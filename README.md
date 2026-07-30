# ETHRON POS AI

Mfumo wa POS na Inventory Management wa kiwango cha enterprise, ulioundwa kwa masoko ya Afrika Mashariki — maduka ya urembo, supermarket, famasi, na electronics.

## Stack

- **Frontend:** React + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui
- **Backend:** Supabase (PostgreSQL, Auth, Realtime, Storage, Edge Functions)
- **State:** TanStack Query (server state) + Zustand (client/auth state)
- **i18n:** react-i18next (English / Kiswahili)

## Muundo wa Folda (Modular Architecture)

```
src/
  modules/          # kila module (auth, dashboard, pos, products, inventory,
                     # purchases, suppliers, customers, reports, expenses,
                     # returns, barcode, ai-assistant, settings) - module mpya
                     # (Accounting, CRM, Multi-Branch) huongezwa hapa bila
                     # kugusa msingi wa mfumo
  components/
    layout/          # AppShell (sidebar + topbar), ProtectedRoute
    ui/               # shadcn components (zitaongezwa)
    shared/           # vipengele vinavyotumika modules zote
  lib/               # supabase client, utils
  stores/            # zustand stores (authStore, n.k)
  types/             # TypeScript types zinazoambatana na database schema
  i18n/              # tafsiri (en.json, sw.json)
supabase/
  migrations/        # SQL migrations, moja kwa kila hatua ya build
  functions/         # Edge Functions (baadaye: notifications, AI recognition)
```

## Kuanzisha Mradi

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Unda project ya Supabase** kwenye supabase.com

3. **Endesha migrations** — kwenye Supabase SQL Editor, endesha kwa mfuatano:
   - `supabase/migrations/0001_foundation.sql` (businesses, branches, profiles, roles, RLS)
   - `supabase/migrations/0002_products_inventory.sql` (categories, suppliers, products, stock_movements,
     RPC `apply_stock_movement`, RLS)

4. **Nakili `.env.example` kuwa `.env`** na jaza:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
   (Vinapatikana Supabase Dashboard -> Project Settings -> API)

5. **Unda business + owner wa kwanza** (mpaka tuwe na onboarding flow):
   - Supabase Dashboard -> Authentication -> Add User (weka email + password)
   - SQL Editor:
     ```sql
     insert into businesses (name, currency, default_language)
     values ('Duka Langu', 'TZS', 'sw')
     returning id;

     -- tumia id iliyorudi hapo juu na id ya user uliyeunda:
     insert into profiles (id, business_id, full_name, role)
     values ('<auth-user-id>', '<business-id>', 'Jina Lako', 'owner');
     ```

6. **Run dev server**
   ```bash
   npm run dev
   ```

## Hatua Zilizokamilika

- [x] Foundation: Project scaffold, design tokens, businesses/branches/profiles, RLS, auth, routing, i18n
- [x] Products: CRUD kamili, SKU auto-generation kwa kategoria, tafuta/filter, low-stock/out-of-stock badges
- [x] Inventory: Stock in/out/adjustment (RPC `apply_stock_movement` inayoweka products.current_stock na ledger sawa daima), historia ya movements

## Hatua Zinazofuata

1. Dashboard (KPIs za mauzo/faida — sasa na data halisi ya Products/Inventory)
2. POS Screen (cart, malipo, barcode scan)
3. Barcode/QR Center
4. Suppliers (module kamili — sasa ni stub tu ndani ya Products)
5. Reports + export (PDF/Excel/CSV)
6. Settings (business info, tax, receipt, printer)
7. AI Product Recognition (placeholder module - inatoa mapendekezo tu)
