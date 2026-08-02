-- ============================================================
-- EXPENSES (safe/idempotent version — safe to re-run)
-- Tracks business operating expenses (rent, utilities, salaries,
-- etc). Not linked to products/stock — purely a cost ledger for
-- the Expenses module and financial reporting.
-- ============================================================

do $$
begin
  if not exists (select 1 from pg_type where typname = 'expense_category') then
    create type expense_category as enum (
      'rent', 'utilities', 'salaries', 'transport', 'supplies',
      'maintenance', 'marketing', 'taxes', 'other'
    );
  end if;
end $$;

create table if not exists expenses (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  branch_id uuid references branches(id) on delete set null,

  category expense_category not null default 'other',
  title text not null,
  amount numeric(12,2) not null check (amount > 0),
  expense_date date not null default current_date,
  notes text,

  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_expenses_business on expenses(business_id, expense_date desc);

-- ============================================================
-- RLS
-- ============================================================
alter table expenses enable row level security;

drop policy if exists "Members can view expenses" on expenses;
create policy "Members can view expenses"
  on expenses for select
  using (business_id = auth_business_id());

drop policy if exists "All roles can manage expenses" on expenses;
create policy "All roles can manage expenses"
  on expenses for all
  using (business_id = auth_business_id() and auth_role() in ('owner', 'admin', 'manager', 'cashier', 'store_keeper'))
  with check (business_id = auth_business_id() and auth_role() in ('owner', 'admin', 'manager', 'cashier', 'store_keeper'));
