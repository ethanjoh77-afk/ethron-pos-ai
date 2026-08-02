-- ============================================================
-- RETURNS (itemized refunds against completed sales)
-- Schema matches src/modules/returns/* exactly:
--   - returns.return_number, returns.subtotal_returned, returns.refund_amount
--   - return_items.quantity_returned
--   - RPC name: create_return(p_sale_id, p_items, p_reason)
-- Sales cannot be written to directly (see "No direct updates to
-- sales" policy), so returns go through this security-definer
-- function, same pattern as complete_sale().
-- ============================================================

create table if not exists returns (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  sale_id uuid not null references sales(id) on delete cascade,

  return_number text not null,
  reason text not null,
  subtotal_returned numeric(12,2) not null default 0,
  refund_amount numeric(12,2) not null default 0,

  processed_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),

  unique (business_id, return_number)
);

create table if not exists return_items (
  id uuid primary key default uuid_generate_v4(),
  return_id uuid not null references returns(id) on delete cascade,
  sale_item_id uuid not null references sale_items(id) on delete cascade,
  product_id uuid references products(id) on delete set null,

  product_name text not null,
  sku text not null,
  quantity_returned numeric(12,2) not null,
  unit_price numeric(12,2) not null,
  line_total numeric(12,2) not null
);

create index if not exists idx_returns_business on returns(business_id, created_at desc);
create index if not exists idx_returns_sale on returns(sale_id);
create index if not exists idx_return_items_return on return_items(return_id);
create index if not exists idx_return_items_sale_item on return_items(sale_item_id);

-- ============================================================
-- Helper: create_return
-- p_items: jsonb array of {"sale_item_id": uuid, "quantity": numeric}
-- Validates each line against (quantity sold - quantity already
-- returned across ALL prior returns for that sale_item), restocks
-- via apply_stock_movement('return', +qty), computes refund_amount
-- with tax applied proportionally from the original sale, and
-- marks the sale 'refunded' once every line item is fully returned.
-- ============================================================
create or replace function create_return(
  p_sale_id uuid,
  p_items jsonb,
  p_reason text
)
returns returns
language plpgsql
security definer
as $$
declare
  v_business_id uuid := auth_business_id();
  v_sale sales;
  v_item jsonb;
  v_sale_item sale_items%rowtype;
  v_return returns;
  v_subtotal_returned numeric := 0;
  v_refund_amount numeric := 0;
  v_line_total numeric;
  v_qty numeric;
  v_already_returned numeric;
  v_remaining_anywhere boolean;
  v_seq int;
  v_return_number text;
begin
  if p_reason is null or length(trim(p_reason)) = 0 then
    raise exception 'Sababu ya marejesho inahitajika';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Chagua angalau bidhaa moja ya kurejesha';
  end if;

  select * into v_sale from sales
  where id = p_sale_id and business_id = v_business_id and status = 'completed'
  for update;

  if v_sale.id is null then
    raise exception 'Mauzo hayakupatikana au hayawezi kurejeshwa';
  end if;

  select count(*) + 1 into v_seq from returns
  where business_id = v_business_id
    and created_at::date = current_date;

  v_return_number := 'RET-' || to_char(now(), 'YYYYMMDD') || '-' || lpad(v_seq::text, 4, '0');

  insert into returns (business_id, sale_id, return_number, reason, subtotal_returned, refund_amount, processed_by)
  values (v_business_id, p_sale_id, v_return_number, p_reason, 0, 0, auth.uid())
  returning * into v_return;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_sale_item from sale_items
    where id = (v_item->>'sale_item_id')::uuid and sale_id = p_sale_id;

    if v_sale_item.id is null then
      raise exception 'Bidhaa ya mauzo haikupatikana';
    end if;

    v_qty := (v_item->>'quantity')::numeric;
    if v_qty <= 0 then
      raise exception 'Kiasi cha kurejesha lazima kiwe zaidi ya sifuri';
    end if;

    select coalesce(sum(ri.quantity_returned), 0) into v_already_returned
    from return_items ri
    where ri.sale_item_id = v_sale_item.id;

    if v_qty > (v_sale_item.quantity - v_already_returned) then
      raise exception 'Kiasi cha kurejesha kimezidi kilichouzwa kwa %', v_sale_item.product_name;
    end if;

    v_line_total := v_qty * v_sale_item.unit_price;
    v_subtotal_returned := v_subtotal_returned + v_line_total;

    insert into return_items (return_id, sale_item_id, product_id, product_name, sku, quantity_returned, unit_price, line_total)
    values (v_return.id, v_sale_item.id, v_sale_item.product_id, v_sale_item.product_name, v_sale_item.sku, v_qty, v_sale_item.unit_price, v_line_total);

    if v_sale_item.product_id is not null then
      perform apply_stock_movement(
        v_sale_item.product_id,
        'return'::stock_movement_type,
        v_qty,
        p_reason,
        v_sale.invoice_number
      );
    end if;
  end loop;

  -- refund_amount = subtotal_returned plus its proportional share of this sale's tax
  v_refund_amount := v_subtotal_returned + case
    when v_sale.subtotal > 0 then round(v_subtotal_returned / v_sale.subtotal * v_sale.tax_amount, 2)
    else 0
  end;

  update returns
  set subtotal_returned = v_subtotal_returned, refund_amount = v_refund_amount
  where id = v_return.id
  returning * into v_return;

  select exists (
    select 1 from sale_items si
    where si.sale_id = p_sale_id
    and si.quantity > coalesce((
      select sum(ri.quantity_returned) from return_items ri where ri.sale_item_id = si.id
    ), 0)
  ) into v_remaining_anywhere;

  if not v_remaining_anywhere then
    update sales set status = 'refunded' where id = p_sale_id;
  end if;

  return v_return;
end;
$$;

-- ============================================================
-- RLS
-- ============================================================
alter table returns enable row level security;
alter table return_items enable row level security;

drop policy if exists "Members can view returns" on returns;
create policy "Members can view returns"
  on returns for select
  using (business_id = auth_business_id());

drop policy if exists "No direct writes to returns" on returns;
create policy "No direct writes to returns"
  on returns for insert
  with check (false);

drop policy if exists "No direct updates to returns" on returns;
create policy "No direct updates to returns"
  on returns for update
  using (false);

drop policy if exists "Members can view return items" on return_items;
create policy "Members can view return items"
  on return_items for select
  using (
    exists (
      select 1 from returns
      where returns.id = return_items.return_id
      and returns.business_id = auth_business_id()
    )
  );

drop policy if exists "No direct writes to return items" on return_items;
create policy "No direct writes to return items"
  on return_items for insert
  with check (false);
