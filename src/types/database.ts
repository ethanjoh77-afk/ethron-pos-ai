// ETHRON POS AI — Database types (hand-authored, mirrors 0001_foundation.sql)
// When the schema grows, regenerate with:
//   npx supabase gen types typescript --project-id <project-id> > src/types/database.ts

export type UserRole = 'owner' | 'admin' | 'manager' | 'cashier' | 'store_keeper'
export type BusinessStatus = 'active' | 'suspended' | 'trial'
export type AppLanguage = 'en' | 'sw'

export interface Business {
  id: string
  name: string
  tin_vrn: string | null
  phone: string | null
  email: string | null
  address: string | null
  currency: string
  default_language: AppLanguage
  tax_rate: number
  logo_url: string | null
  status: BusinessStatus
  created_at: string
  updated_at: string
}

export interface Branch {
  id: string
  business_id: string
  name: string
  address: string | null
  phone: string | null
  is_main: boolean
  is_active: boolean
  created_at: string
}

export interface Profile {
  id: string
  business_id: string | null
  branch_id: string | null
  full_name: string
  phone: string | null
  avatar_url: string | null
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
}

export type StockMovementType =
  | 'opening'
  | 'stock_in'
  | 'stock_out'
  | 'adjustment'
  | 'sale'
  | 'return'
  | 'transfer'

export type ProductStatus = 'active' | 'inactive' | 'discontinued'

export interface Category {
  id: string
  business_id: string
  name: string
  sku_prefix: string
  color: string | null
  created_at: string
}

export interface Supplier {
  id: string
  business_id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  is_active: boolean
  created_at: string
}

export interface Product {
  id: string
  business_id: string
  branch_id: string | null

  name: string
  sku: string
  barcode: string | null
  qr_code: string | null

  category_id: string | null
  supplier_id: string | null
  brand: string | null

  buying_price: number
  selling_price: number

  current_stock: number
  min_stock: number
  max_stock: number | null

  image_url: string | null
  description: string | null
  expiry_date: string | null
  color: string | null
  size: string | null
  weight: number | null

  status: ProductStatus
  created_at: string
  updated_at: string
}

// Product joined with its category name — used in list views
export interface ProductWithCategory extends Product {
  category: Pick<Category, 'id' | 'name' | 'color'> | null
}

export interface StockMovement {
  id: string
  business_id: string
  product_id: string
  branch_id: string | null
  movement_type: StockMovementType
  quantity: number
  stock_before: number
  stock_after: number
  reason: string | null
  reference: string | null
  created_by: string | null
  created_at: string
}

export interface StockMovementWithProduct extends StockMovement {
  product: Pick<Product, 'id' | 'name' | 'sku'> | null
}

export interface Database {
  public: {
    Tables: {
      businesses: {
        Row: Business
        Insert: Partial<Business> & Pick<Business, 'name'>
        Update: Partial<Business>
        Relationships: []
      }
      branches: {
        Row: Branch
        Insert: Partial<Branch> & Pick<Branch, 'business_id' | 'name'>
        Update: Partial<Branch>
        Relationships: []
      }
      profiles: {
        Row: Profile
        Insert: Partial<Profile> & Pick<Profile, 'id' | 'full_name'>
        Update: Partial<Profile>
        Relationships: []
      }
      categories: {
        Row: Category
        Insert: Partial<Category> & Pick<Category, 'business_id' | 'name' | 'sku_prefix'>
        Update: Partial<Category>
        Relationships: []
      }
      suppliers: {
        Row: Supplier
        Insert: Partial<Supplier> & Pick<Supplier, 'business_id' | 'name'>
        Update: Partial<Supplier>
        Relationships: []
      }
      products: {
        Row: Product
        Insert: Partial<Product> & Pick<Product, 'business_id' | 'name' | 'sku'>
        Update: Partial<Product>
        Relationships: []
      }
      stock_movements: {
        Row: StockMovement
        Insert: Partial<StockMovement> &
          Pick<StockMovement, 'business_id' | 'product_id' | 'movement_type' | 'quantity' | 'stock_before' | 'stock_after'>
        Update: Partial<StockMovement>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_role: UserRole
      business_status: BusinessStatus
      stock_movement_type: StockMovementType
      product_status: ProductStatus
    }
    CompositeTypes: Record<string, never>
  }
}
