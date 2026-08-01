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

export type PaymentMethod = 'cash' | 'card' | 'mobile_money' | 'bank' | 'mixed'
export type SaleStatus = 'completed' | 'held' | 'cancelled' | 'refunded'

export interface Customer {
  id: string
  business_id: string
  name: string
  phone: string | null
  email: string | null
  is_active: boolean
  created_at: string
}

export interface Sale {
  id: string
  business_id: string
  branch_id: string | null
  cashier_id: string | null
  customer_id: string | null
  invoice_number: string
  subtotal: number
  discount_amount: number
  tax_amount: number
  total_amount: number
  payment_method: PaymentMethod
  status: SaleStatus
  notes: string | null
  created_at: string
}

export interface SaleItem {
  id: string
  sale_id: string
  product_id: string | null
  product_name: string
  sku: string
  quantity: number
  unit_price: number
  line_total: number
}

export interface SaleWithItems extends Sale {
  items: SaleItem[]
  customer: Pick<Customer, 'id' | 'name' | 'phone'> | null
}

export type ExpenseCategory =
  | 'rent'
  | 'utilities'
  | 'salaries'
  | 'transport'
  | 'supplies'
  | 'maintenance'
  | 'marketing'
  | 'taxes'
  | 'other'

export interface Expense {
  id: string
  business_id: string
  branch_id: string | null
  category: ExpenseCategory
  title: string
  amount: number
  expense_date: string
  notes: string | null
  created_by: string | null
  created_at: string
}

export interface Return {
  id: string
  business_id: string
  sale_id: string
  return_number: string
  reason: string
  subtotal_returned: number
  refund_amount: number
  processed_by: string | null
  created_at: string
}

export interface ReturnItem {
  id: string
  return_id: string
  sale_item_id: string
  product_id: string | null
  product_name: string
  sku: string
  quantity_returned: number
  unit_price: number
  line_total: number
}

export interface ReturnWithItems extends Return {
  items: ReturnItem[]
  sale: Pick<Sale, 'id' | 'invoice_number' | 'total_amount' | 'created_at'> | null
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
      customers: {
        Row: Customer
        Insert: Partial<Customer> & Pick<Customer, 'business_id' | 'name'>
        Update: Partial<Customer>
        Relationships: []
      }
      sales: {
        Row: Sale
        Insert: Partial<Sale> & Pick<Sale, 'business_id' | 'invoice_number'>
        Update: Partial<Sale>
        Relationships: []
      }
      sale_items: {
        Row: SaleItem
        Insert: Partial<SaleItem> & Pick<SaleItem, 'sale_id' | 'product_name' | 'sku' | 'quantity' | 'unit_price' | 'line_total'>
        Update: Partial<SaleItem>
        Relationships: []
      }
      returns: {
        Row: Return
        Insert: Partial<Return> & Pick<Return, 'business_id' | 'sale_id' | 'reason'>
        Update: Partial<Return>
        Relationships: []
      }
      return_items: {
        Row: ReturnItem
        Insert: Partial<ReturnItem> & Pick<ReturnItem, 'return_id' | 'sale_item_id' | 'product_name' | 'sku' | 'quantity_returned' | 'unit_price' | 'line_total'>
        Update: Partial<ReturnItem>
        Relationships: []
      }
      expenses: {
        Row: Expense
        Insert: Partial<Expense> & Pick<Expense, 'business_id' | 'title' | 'amount'>
        Update: Partial<Expense>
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
      payment_method: PaymentMethod
      sale_status: SaleStatus
      expense_category: ExpenseCategory
    }
    CompositeTypes: Record<string, never>
  }
}