-- ============================================================
-- ETHRON POS AI — Foundation Migration
-- Roles, Businesses, Branches, Profiles, RLS
-- ============================================================

-- ---------- Extensions ----------
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ---------- Enums ----------
create type user_role as enum ('owner', 'admin', 'manager', 'cashier', 'store_keeper');
create type business_status as enum ('active', 'suspended', 'trial');

-- ============================================================
-- BUSINESSES
-- One row per tenant. Everything else is scoped by business_id,
-- so multi-branch / multi-tenant later requires no schema rewrite.
-- ============================================================
create table businesses (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  tin_vrn text,
  phone text,
  email text,
  address text,
  currency text not null default 'TZS',
  default_language text not null default 'sw' check (default_language in ('en', 'sw')),
  tax_rate numeric(5,2) not null default 18.00,
  logo_url text,
  status business_status not null default 'trial',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- BRANCHES
-- Future-ready for Multi-Branch. A fresh business gets one
-- "Main Branch" row automatically (see trigger below).
-- ============================================================
create table branches (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  address text,
  phone text,
  is_main boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_branches_business on branches(business_id);

-- ============================================================
-- PROFILES
-- Extends auth.users. Every login gets exactly one profile row.
-- ============================================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  business_id uuid references businesses(id) on delete cascade,
  branch_id uuid references branches(id) on delete set null,
  full_name text not null,
  phone text,
  avatar_url text,
  role user_role not null default 'cashier',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_business on profiles(business_id);
create index idx_profiles_branch on profiles(branch_id);

-- ============================================================
-- updated_at auto-touch trigger (reused by later migrations too)
-- ============================================================
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_businesses_updated_at
  before update on businesses
  for each row execute function set_updated_at();

create trigger trg_profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- ============================================================
-- Auto-provision: new business -> Main Branch
-- ============================================================
create or replace function create_main_branch()
returns trigger
language plpgsql
as $$
begin
  insert into branches (business_id, name, is_main, is_active)
  values (new.id, 'Main Branch', true, true);
  return new;
end;
$$;

create trigger trg_business_main_branch
  after insert on businesses
  for each row execute function create_main_branch();

-- ============================================================
-- Helper: current user's business_id (used across all RLS policies)
-- SECURITY DEFINER avoids recursive RLS lookups on profiles.
-- ============================================================
create or replace function auth_business_id()
returns uuid
language sql
security definer
stable
as $$
  select business_id from profiles where id = auth.uid();
$$;

create or replace function auth_role()
returns user_role
language sql
security definer
stable
as $$
  select role from profiles where id = auth.uid();
$$;

-- ============================================================
-- RLS
-- ============================================================
alter table businesses enable row level security;
alter table branches enable row level security;
alter table profiles enable row level security;

-- Businesses: members can read their own business; only owner/admin can update
create policy "Members can view their business"
  on businesses for select
  using (id = auth_business_id());

create policy "Owner or admin can update business"
  on businesses for update
  using (id = auth_business_id() and auth_role() in ('owner', 'admin'));

-- Branches: scoped to business
create policy "Members can view branches in their business"
  on branches for select
  using (business_id = auth_business_id());

create policy "Owner or admin can manage branches"
  on branches for all
  using (business_id = auth_business_id() and auth_role() in ('owner', 'admin'))
  with check (business_id = auth_business_id() and auth_role() in ('owner', 'admin'));

-- Profiles: users see colleagues in the same business; only owner/admin edit roles
create policy "Users can view profiles in their business"
  on profiles for select
  using (business_id = auth_business_id());

create policy "Users can update their own profile"
  on profiles for update
  using (id = auth.uid());

create policy "Owner or admin can manage all profiles in business"
  on profiles for all
  using (business_id = auth_business_id() and auth_role() in ('owner', 'admin'))
  with check (business_id = auth_business_id() and auth_role() in ('owner', 'admin'));
