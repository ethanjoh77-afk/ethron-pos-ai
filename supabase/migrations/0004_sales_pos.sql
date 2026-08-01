-- ============================================================
-- ETHRON POS AI — Sales / POS Migration
-- Customers (stub), Sales, Sale Items, checkout RPCs
-- ============================================================

create type payment_method as enum ('cash', 'card', 'mobile_money', 'bank', 'mixed');
create type sale_status as enum ('completed', 'held', 'cancelled', 'refunded');

-- ============================================================
-- CUSTOMERS (stub — full CRM-style customer module comes later)
-- ============================================================
create table customers (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_customers_business on customers(business_id);

-- ============================================================
-- SALES
-- ============================================================
create table sales (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  branch_id uuid references branches(id) on delete set null,
  cashier_id uuid references profiles(id) on delete set null,
  customer_id uuid references customers(id) on delete set null,

  invoice_number text not null,

  subtotal numeric(12,2) not null default 0,
  discount_amount numeric(12,2) not null default 0,
  tax_amount numeric(12,2) not null default 0,
  total_amount numeric(12,2) not null default 0,

  payment_method payment_method not null default 'cash',
  status sale_status not null default 'completed',
  notes text,

  created_at timestamptz not null default now(),

  unique (business_id, invoice_number)
);

create index idx_sales_business on sales(business_id, created_at desc);
create index idx_sales_status on sales(business_id, status);
create index idx_sales_cashier on sales(cashier_id);

-- ============================================================
-- SALE ITEMS
-- ============================================================
create table sale_items (
  id uuid primary key default uuid_generate_v4(),
  sale_id uuid not null references sales(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  sku text not null,
  quantity numeric(12,2) not null,
  unit_price numeric(12,2) not null,
  line_total numeric(12,2) not null
);

create index idx_sale_items_sale on sale_items(sale_id);

-- ============================================================
-- Helper: complete_sale
-- ============================================================
create or replace function complete_sale(
  p_items jsonb,
  p_customer_id uuid default null,
  p_discount_amount numeric default 0,
  p_payment_method payment_method default 'cash',
  p_notes text default null,
  p_status sale_status default 'completed'
)
returns sales
language plpgsql
security definer
as $$
declare
  v_business_id uuid := auth_business_id();
  v_branch_id uuid;
  v_cashier_id uuid := auth.uid();
  v_subtotal numeric := 0;
  v_tax_rate numeric;
  v_tax_amount numeric;
  v_total numeric;
  v_sale sales;
  v_item jsonb;
  v_invoice_number text;
  v_seq int;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Sale must have at least one item';
  end if;

  select branch_id into v_branch_id from profiles where id = v_cashier_id;
  select tax_rate into v_tax_rate from businesses where id = v_business_id;

  select coalesce(sum((elem->>'quantity')::numeric * (elem->>'unit_price')::numeric), 0)
  into v_subtotal
  from jsonb_array_elements(p_items) elem;

  v_tax_amount := round(greatest(v_subtotal - p_discount_amount, 0) * coalesce(v_tax_rate, 0) / 100, 2);
  v_total := greatest(v_subtotal - p_discount_amount, 0) + v_tax_amount;

  select count(*) + 1 into v_seq
  from sales
  where business_id = v_business_id
    and created_at::date = current_date;

  v_invoice_number := 'INV-' || to_char(now(), 'YYYYMMDD') || '-' || lpad(v_seq::text, 4, '0');

  insert into sales (
    business_id, branch_id, cashier_id, customer_id, invoice_number,
    subtotal, discount_amount, tax_amount, total_amount, payment_method, status, notes
  )
  values (
    v_business_id, v_branch_id, v_cashier_id, p_customer_id, v_invoice_number,
    v_subtotal, p_discount_amount, v_tax_amount, v_total, p_payment_method, p_status, p_notes
  )
  returning * into v_sale;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, line_total)
    values (
      v_sale.id,
      (v_item->>'product_id')::uuid,
      v_item->>'product_name',
      v_item->>'sku',
      (v_item->>'quantity')::numeric,
      (v_item->>'unit_price')::numeric,
      (v_item->>'quantity')::numeric * (v_item->>'unit_price')::numeric
    );

    if p_status = 'completed' then
      perform apply_stock_movement(
        (v_item->>'product_id')::uuid,
        'sale'::stock_movement_type,
        -1 * (v_item->>'quantity')::numeric,
        'POS Sale ' || v_invoice_number,
        v_invoice_number
      );
    end if;
  end loop;

  return v_sale;
end;
$$;

-- ============================================================
-- Helper: complete_held_sale
-- ============================================================
create or replace function complete_held_sale(
  p_sale_id uuid,
  p_payment_method payment_method default 'cash'
)
returns sales
language plpgsql
security definer
as $$
declare
  v_business_id uuid := auth_business_id();
  v_sale sales;
  v_item record;
begin
  select * into v_sale from sales
  where id = p_sale_id and business_id = v_business_id and status = 'held'
  for update;

  if v_sale.id is null then
    raise exception 'Held sale not found';
  end if;

  for v_item in select product_id, quantity from sale_items where sale_id = p_sale_id
  loop
    perform apply_stock_movement(
      v_item.product_id,
      'sale'::stock_movement_type,
      -1 * v_item.quantity,
      'POS Sale (resumed) ' || v_sale.invoice_number,
      v_sale.invoice_number
    );
  end loop;

  update sales
  set status = 'completed', payment_method = p_payment_method
  where id = p_sale_id
  returning * into v_sale;

  return v_sale;
end;
$$;

-- ============================================================
-- Helper: cancel_held_sale
-- ============================================================
create or replace function cancel_held_sale(p_sale_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update sales
  set status = 'cancelled'
  where id = p_sale_id
    and business_id = auth_business_id()
    and status = 'held';
end;
$$;

-- ============================================================
-- RLS
-- ============================================================
alter table customers enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;

create policy "Members can view customers"
  on customers for select
  using (business_id = auth_business_id());

create policy "Cashier+ can manage customers"
  on customers for all
  using (business_id = auth_business_id() and auth_role() in ('owner', 'admin', 'manager', 'cashier'))
  with check (business_id = auth_business_id() and auth_role() in ('owner', 'admin', 'manager', 'cashier'));

create policy "Members can view sales"
  on sales for select
  using (business_id = auth_business_id());

create policy "No direct writes to sales"
  on sales for insert
  with check (false);

create policy "No direct updates to sales"
  on sales for update
  using (false);

create policy "Members can view sale items"
  on sale_items for select
  using (
    exists (
      select 1 from sales
      where sales.id = sale_items.sale_id
      and sales.business_id = auth_business_id()
    )
  );

create policy "No direct writes to sale items"
  on sale_items for insert
  with check (false);