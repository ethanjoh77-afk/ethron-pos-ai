-- ============================================================
-- ETHRON POS AI — Products & Inventory Migration
-- Categories, Suppliers (stub), Products, Stock Movements
-- ============================================================

create type stock_movement_type as enum ('opening', 'stock_in', 'stock_out', 'adjustment', 'sale', 'return', 'transfer');
create type product_status as enum ('active', 'inactive', 'discontinued');

-- ============================================================
-- CATEGORIES
-- ============================================================
create table categories (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  sku_prefix text not null, -- e.g. 'COS' for cosmetics -> COS-0001
  color text, -- for UI badges/charts
  created_at timestamptz not null default now(),
  unique (business_id, name),
  unique (business_id, sku_prefix)
);

create index idx_categories_business on categories(business_id);

-- ============================================================
-- SUPPLIERS (stub — full CRM-style supplier module comes later)
-- ============================================================
create table suppliers (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  address text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_suppliers_business on suppliers(business_id);

-- ============================================================
-- PRODUCTS
-- ============================================================
create table products (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  branch_id uuid references branches(id) on delete set null,

  name text not null,
  sku text not null,
  barcode text,
  qr_code text,

  category_id uuid references categories(id) on delete set null,
  supplier_id uuid references suppliers(id) on delete set null,
  brand text,

  buying_price numeric(12,2) not null default 0,
  selling_price numeric(12,2) not null default 0,

  current_stock numeric(12,2) not null default 0,
  min_stock numeric(12,2) not null default 5,
  max_stock numeric(12,2),

  image_url text,
  description text,
  expiry_date date,
  color text,
  size text,
  weight numeric(10,3),

  status product_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (business_id, sku)
);

create index idx_products_business on products(business_id);
create index idx_products_category on products(category_id);
create index idx_products_supplier on products(supplier_id);
create index idx_products_barcode on products(barcode);
-- Fast "low stock" / "out of stock" lookups feeding the dashboard
create index idx_products_stock on products(business_id, current_stock);

create trigger trg_products_updated_at
  before update on products
  for each row execute function set_updated_at();

-- ============================================================
-- STOCK MOVEMENTS
-- Append-only ledger. current_stock on products is the running
-- total; every change to it must be paired with a row here so
-- Inventory History / Stock Movement reports stay accurate.
-- ============================================================
create table stock_movements (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  branch_id uuid references branches(id) on delete set null,

  movement_type stock_movement_type not null,
  quantity numeric(12,2) not null, -- positive = stock in, negative = stock out
  stock_before numeric(12,2) not null,
  stock_after numeric(12,2) not null,

  reason text,
  reference text, -- e.g. invoice number, purchase order number
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index idx_stock_movements_business on stock_movements(business_id);
create index idx_stock_movements_product on stock_movements(product_id, created_at desc);

-- ============================================================
-- Helper: apply a stock movement atomically
-- Keeps products.current_stock and the stock_movements ledger
-- perfectly in sync — always call this instead of updating
-- products.current_stock directly.
-- ============================================================
create or replace function apply_stock_movement(
  p_product_id uuid,
  p_movement_type stock_movement_type,
  p_quantity numeric, -- signed: positive in, negative out
  p_reason text default null,
  p_reference text default null
)
returns stock_movements
language plpgsql
security definer
as $$
declare
  v_business_id uuid := auth_business_id();
  v_branch_id uuid;
  v_stock_before numeric;
  v_stock_after numeric;
  v_movement stock_movements;
begin
  select current_stock, branch_id into v_stock_before, v_branch_id
  from products
  where id = p_product_id and business_id = v_business_id
  for update;

  if v_stock_before is null then
    raise exception 'Product not found or not accessible';
  end if;

  v_stock_after := v_stock_before + p_quantity;

  if v_stock_after < 0 then
    raise exception 'Insufficient stock: available %, requested %', v_stock_before, abs(p_quantity);
  end if;

  update products
  set current_stock = v_stock_after
  where id = p_product_id;

  insert into stock_movements (
    business_id, product_id, branch_id, movement_type,
    quantity, stock_before, stock_after, reason, reference, created_by
  )
  values (
    v_business_id, p_product_id, v_branch_id, p_movement_type,
    p_quantity, v_stock_before, v_stock_after, p_reason, p_reference, auth.uid()
  )
  returning * into v_movement;

  return v_movement;
end;
$$;

-- ============================================================
-- RLS
-- ============================================================
alter table categories enable row level security;
alter table suppliers enable row level security;
alter table products enable row level security;
alter table stock_movements enable row level security;

create policy "Members can view categories"
  on categories for select
  using (business_id = auth_business_id());

create policy "Manager+ can manage categories"
  on categories for all
  using (business_id = auth_business_id() and auth_role() in ('owner', 'admin', 'manager'))
  with check (business_id = auth_business_id() and auth_role() in ('owner', 'admin', 'manager'));

create policy "Members can view suppliers"
  on suppliers for select
  using (business_id = auth_business_id());

create policy "Manager+ can manage suppliers"
  on suppliers for all
  using (business_id = auth_business_id() and auth_role() in ('owner', 'admin', 'manager', 'store_keeper'))
  with check (business_id = auth_business_id() and auth_role() in ('owner', 'admin', 'manager', 'store_keeper'));

create policy "Members can view products"
  on products for select
  using (business_id = auth_business_id());

create policy "Manager+ can manage products"
  on products for all
  using (business_id = auth_business_id() and auth_role() in ('owner', 'admin', 'manager', 'store_keeper'))
  with check (business_id = auth_business_id() and auth_role() in ('owner', 'admin', 'manager', 'store_keeper'));

create policy "Members can view stock movements"
  on stock_movements for select
  using (business_id = auth_business_id());

-- Direct inserts are blocked; movements should go through apply_stock_movement()
-- (SECURITY DEFINER) so current_stock and the ledger can never drift apart.
create policy "No direct inserts into stock movements"
  on stock_movements for insert
  with check (false);
