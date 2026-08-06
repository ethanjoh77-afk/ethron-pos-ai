-- ============================================================
-- ETHRON POS AI — Demo/Trial Self-Registration
-- Lets a prospective customer sign up on their own (no admin
-- invite needed), get a fresh "trial" business, and land on a
-- Dashboard that is already full of realistic sample data —
-- products, suppliers, customers, purchases, sales history,
-- and expenses — so they can explore every module immediately
-- before deciding to buy.
--
-- Safe to re-run (idempotent): uses create or replace function
-- and drop-if-exists for policies.
-- ============================================================

-- ============================================================
-- Entry point: called once, right after supabase.auth.signUp(),
-- from an authenticated session that has NO profile row yet.
-- Creates business + Main Branch (via existing trigger) + owner
-- profile, then seeds demo data.
-- ============================================================
create or replace function register_demo_business(
  p_business_name text,
  p_full_name text,
  p_phone text default null
)
returns businesses
language plpgsql
security definer
as $$
declare
  v_uid uuid := auth.uid();
  v_business businesses;
  v_branch_id uuid;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  if exists (select 1 from profiles where id = v_uid) then
    raise exception 'This account is already linked to a business';
  end if;

  insert into businesses (name, phone, currency, default_language, tax_rate, status)
  values (p_business_name, p_phone, 'TZS', 'sw', 18.00, 'trial')
  returning * into v_business;

  select id into v_branch_id from branches where business_id = v_business.id and is_main = true;

  insert into profiles (id, business_id, branch_id, full_name, phone, role, is_active)
  values (v_uid, v_business.id, v_branch_id, p_full_name, p_phone, 'owner', true);

  perform seed_demo_business_data(v_business.id, v_branch_id, v_uid);

  return v_business;
end;
$$;

grant execute on function register_demo_business(text, text, text) to authenticated;
revoke all on function register_demo_business(text, text, text) from anon, public;

-- ============================================================
-- Internal: populates a freshly created business with realistic
-- sample data covering every module (Products, Inventory,
-- Suppliers, Customers, Purchases, POS Sales, Expenses).
-- Not intended to be called directly by clients.
-- ============================================================
create or replace function seed_demo_business_data(
  p_business_id uuid,
  p_branch_id uuid,
  p_owner_id uuid
)
returns void
language plpgsql
security definer
as $$
declare
  v_cat_vin uuid;
  v_cat_vyk uuid;
  v_cat_usf uuid;
  v_cat_vip uuid;

  v_sup1 uuid;
  v_sup2 uuid;

  v_cust1 uuid;
  v_cust2 uuid;
  v_cust3 uuid;
  v_cust4 uuid;

  v_product_ids uuid[] := '{}';
  v_product_prices numeric[] := '{}';
  v_product_id uuid;

  -- product seed row
  v_name text; v_sku text; v_cat uuid; v_sup uuid; v_buy numeric; v_sell numeric;
  v_opening numeric; v_min numeric;

  v_before numeric; v_after numeric;

  v_day int;
  v_sale_id uuid;
  v_invoice text;
  v_seq int;
  v_items_in_sale int;
  v_i int;
  v_pick int;
  v_qty numeric;
  v_subtotal numeric;
  v_tax numeric;
  v_total numeric;
  v_customer uuid;
  v_payment payment_method;
  v_created_at timestamptz;
  v_line_total numeric;
begin
  -- ---------------- Categories ----------------
  insert into categories (business_id, name, sku_prefix, color) values
    (p_business_id, 'Vinywaji', 'VIN', '#3B82F6') returning id into v_cat_vin;
  insert into categories (business_id, name, sku_prefix, color) values
    (p_business_id, 'Vyakula', 'VYK', '#22C55E') returning id into v_cat_vyk;
  insert into categories (business_id, name, sku_prefix, color) values
    (p_business_id, 'Usafi', 'USF', '#F59E0B') returning id into v_cat_usf;
  insert into categories (business_id, name, sku_prefix, color) values
    (p_business_id, 'Vipodozi', 'VIP', '#EC4899') returning id into v_cat_vip;

  -- ---------------- Suppliers ----------------
  insert into suppliers (business_id, name, phone, email, address) values
    (p_business_id, 'Bakhressa Group', '0754123456', 'orders@bakhressa.co.tz', 'Dar es Salaam')
    returning id into v_sup1;
  insert into suppliers (business_id, name, phone, email, address) values
    (p_business_id, 'Azam Trading Co.', '0765987654', 'sales@azam.co.tz', 'Dar es Salaam')
    returning id into v_sup2;

  -- ---------------- Customers ----------------
  insert into customers (business_id, name, phone) values
    (p_business_id, 'Juma Mwakisu', '0712345001') returning id into v_cust1;
  insert into customers (business_id, name, phone) values
    (p_business_id, 'Fatuma Ally', '0712345002') returning id into v_cust2;
  insert into customers (business_id, name, phone) values
    (p_business_id, 'Baraka Stores (Jumla)', '0712345003') returning id into v_cust3;
  insert into customers (business_id, name, phone) values
    (p_business_id, 'Neema Chacha', '0712345004') returning id into v_cust4;

  -- ---------------- Products + opening stock + one restock ----------------
  -- (name, sku, category, supplier, buying_price, selling_price, opening_stock, min_stock)
  for v_name, v_sku, v_cat, v_sup, v_buy, v_sell, v_opening, v_min in
    select * from (values
      ('Coca-Cola 500ml',            'VIN-0001', v_cat_vin, v_sup2,  900.00, 1500.00, 120::numeric, 20::numeric),
      ('Maji Kilimanjaro 1.5L',      'VIN-0002', v_cat_vin, v_sup2,  700.00, 1200.00,  80::numeric, 15::numeric),
      ('Azam Juice 1L',              'VIN-0003', v_cat_vin, v_sup2, 2500.00, 3800.00,  45::numeric, 10::numeric),
      ('Sukari Kilo 1',              'VYK-0001', v_cat_vyk, v_sup1, 2800.00, 3500.00,  60::numeric, 15::numeric),
      ('Unga wa Ngano Kilo 2',       'VYK-0002', v_cat_vyk, v_sup1, 3200.00, 4200.00,  50::numeric, 10::numeric),
      ('Mchele Kilo 5',              'VYK-0003', v_cat_vyk, v_sup1, 12000.00, 15000.00, 30::numeric, 8::numeric),
      ('Mafuta ya Kupikia Litre 1',  'VYK-0004', v_cat_vyk, v_sup1, 4500.00, 5800.00,  40::numeric, 10::numeric),
      ('Sabuni ya Kufulia Omo 1kg',  'USF-0001', v_cat_usf, v_sup1, 3500.00, 4800.00,  55::numeric, 12::numeric),
      ('Dawa ya Meno Colgate',       'USF-0002', v_cat_usf, v_sup2, 1800.00, 2800.00,  70::numeric, 15::numeric),
      ('Karatasi ya Choo (Rola 4)',  'USF-0003', v_cat_usf, v_sup1, 2200.00, 3200.00,  65::numeric, 15::numeric),
      ('Losheni Vaseline 400ml',     'VIP-0001', v_cat_vip, v_sup2, 4000.00, 6000.00,  35::numeric, 8::numeric),
      ('Perfume Roll-on',            'VIP-0002', v_cat_vip, v_sup2, 2500.00, 4000.00,  40::numeric, 10::numeric)
    ) as t(name, sku, cat, sup, buy, sell, opening, min_stock)
  loop
    insert into products (
      business_id, branch_id, name, sku, category_id, supplier_id,
      buying_price, selling_price, current_stock, min_stock, status
    )
    values (
      p_business_id, p_branch_id, v_name, v_sku, v_cat, v_sup,
      v_buy, v_sell, 0, v_min, 'active'
    )
    returning id into v_product_id;

    -- Opening stock movement (30 days ago)
    v_before := 0;
    v_after := v_opening;
    insert into stock_movements (
      business_id, product_id, branch_id, movement_type, quantity,
      stock_before, stock_after, reason, reference, created_by, created_at
    ) values (
      p_business_id, v_product_id, p_branch_id, 'opening', v_opening,
      v_before, v_after, 'Stock ya awali', null, p_owner_id, now() - interval '30 days'
    );

    -- One restock ~18 days ago (adds ~40% more)
    v_before := v_after;
    v_after := v_before + round(v_opening * 0.4);
    insert into stock_movements (
      business_id, product_id, branch_id, movement_type, quantity,
      stock_before, stock_after, reason, reference, created_by, created_at
    ) values (
      p_business_id, v_product_id, p_branch_id, 'stock_in', round(v_opening * 0.4),
      v_before, v_after, 'Ununuzi wa kawaida', 'PO-DEMO-0001', p_owner_id, now() - interval '18 days'
    );

    update products set current_stock = v_after where id = v_product_id;

    v_product_ids := array_append(v_product_ids, v_product_id);
    v_product_prices := array_append(v_product_prices, v_sell);
  end loop;

  -- ---------------- Expenses (past ~30 days) ----------------
  insert into expenses (business_id, branch_id, category, title, amount, expense_date, created_by) values
    (p_business_id, p_branch_id, 'rent', 'Kodi ya Jengo - Mwezi Huu', 450000, current_date - 25, p_owner_id),
    (p_business_id, p_branch_id, 'utilities', 'Umeme na Maji', 85000, current_date - 18, p_owner_id),
    (p_business_id, p_branch_id, 'salaries', 'Mishahara ya Wafanyakazi', 600000, current_date - 10, p_owner_id),
    (p_business_id, p_branch_id, 'transport', 'Usafiri wa Kuchukua Bidhaa', 40000, current_date - 5, p_owner_id);

  -- ---------------- Sales history (past 20 days) ----------------
  for v_day in reverse 20..1 loop
    v_created_at := now() - (v_day || ' days')::interval + ((v_day % 6) || ' hours')::interval;

    -- 1 to 2 sales per day
    for v_seq in 1..(1 + (v_day % 2)) loop
      v_items_in_sale := 1 + ((v_day + v_seq) % 3); -- 1..3 items
      v_subtotal := 0;
      v_customer := case (v_day + v_seq) % 5
        when 0 then v_cust1 when 1 then v_cust2 when 2 then v_cust3 when 3 then v_cust4 else null end;
      v_payment := case (v_day + v_seq) % 3
        when 0 then 'cash'::payment_method when 1 then 'mobile_money'::payment_method else 'card'::payment_method end;
      v_invoice := 'INV-DEMO-' || to_char(v_created_at, 'YYYYMMDD') || '-' || lpad(v_seq::text, 4, '0');

      insert into sales (
        business_id, branch_id, cashier_id, customer_id, invoice_number,
        subtotal, discount_amount, tax_amount, total_amount, payment_method, status, created_at
      ) values (
        p_business_id, p_branch_id, p_owner_id, v_customer,
        v_invoice, 0, 0, 0, 0, v_payment, 'completed', v_created_at
      ) returning id into v_sale_id;

      for v_i in 1..v_items_in_sale loop
        v_pick := 1 + ((v_day * 3 + v_seq * 7 + v_i * 11) % array_length(v_product_ids, 1));
        v_product_id := v_product_ids[v_pick];
        v_qty := 1 + ((v_day + v_i) % 3); -- 1..3

        select current_stock into v_before from products where id = v_product_id;
        if v_before < v_qty then
          continue; -- skip if not enough stock left
        end if;
        v_after := v_before - v_qty;

        v_line_total := v_qty * v_product_prices[v_pick];
        v_subtotal := v_subtotal + v_line_total;

        insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, line_total)
        select v_sale_id, p.id, p.name, p.sku, v_qty, p.selling_price, v_line_total
        from products p where p.id = v_product_id;

        update products set current_stock = v_after where id = v_product_id;

        insert into stock_movements (
          business_id, product_id, branch_id, movement_type, quantity,
          stock_before, stock_after, reason, reference, created_by, created_at
        ) values (
          p_business_id, v_product_id, p_branch_id, 'sale', -v_qty,
          v_before, v_after, 'Mauzo ya POS', v_invoice, p_owner_id, v_created_at
        );
      end loop;

      v_tax := round(v_subtotal * 0.18, 2);
      v_total := v_subtotal + v_tax;

      update sales set subtotal = v_subtotal, tax_amount = v_tax, total_amount = v_total
      where id = v_sale_id;
    end loop;
  end loop;
end;
$$;

-- seed_demo_business_data is an internal helper only — never callable
-- directly by client roles (it trusts its business_id argument blindly).
-- register_demo_business() calls it via `perform`, which runs as the
-- function owner because register_demo_business is itself SECURITY
-- DEFINER, so this revoke does not break the intended flow.
revoke all on function seed_demo_business_data(uuid, uuid, uuid) from anon, authenticated, public;
