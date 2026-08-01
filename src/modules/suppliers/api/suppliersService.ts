import { supabase } from '@/lib/supabase'
import type { ProductWithCategory, Supplier } from '@/types/database'

export interface SupplierInput {
  name: string
  phone?: string | null
  email?: string | null
  address?: string | null
  is_active?: boolean
}

export interface SupplierWithStats extends Supplier {
  productCount: number
  stockValue: number
}

export const suppliersService = {
  async list(businessId: string): Promise<SupplierWithStats[]> {
    const { data: suppliersData, error: suppliersError } = await supabase
      .from('suppliers')
      .select('*')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false })

    if (suppliersError) throw suppliersError
    const suppliers = (suppliersData as unknown as Supplier[]) ?? []
    if (suppliers.length === 0) return []

    const { data: productsData, error: productsError } = await supabase
      .from('products')
      .select('supplier_id, current_stock, buying_price')
      .eq('business_id', businessId)
      .not('supplier_id', 'is', null)

    if (productsError) throw productsError
    const products = (productsData as unknown as { supplier_id: string; current_stock: number; buying_price: number }[]) ?? []

    const statsBySupplier = new Map<string, { productCount: number; stockValue: number }>()
    for (const p of products) {
      const existing = statsBySupplier.get(p.supplier_id)
      const value = p.current_stock * p.buying_price
      if (existing) {
        existing.productCount += 1
        existing.stockValue += value
      } else {
        statsBySupplier.set(p.supplier_id, { productCount: 1, stockValue: value })
      }
    }

    return suppliers.map((s) => {
      const stats = statsBySupplier.get(s.id)
      return {
        ...s,
        productCount: stats?.productCount ?? 0,
        stockValue: stats?.stockValue ?? 0,
      }
    })
  },

  async create(businessId: string, input: SupplierInput): Promise<Supplier> {
    const { data, error } = await supabase
      .from('suppliers')
      .insert({ ...input, business_id: businessId } as never)
      .select('*')
      .single()
    if (error) throw error
    return data as unknown as Supplier
  },

  async update(id: string, input: Partial<SupplierInput>): Promise<Supplier> {
    const { data, error } = await supabase
      .from('suppliers')
      .update(input as never)
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw error
    return data as unknown as Supplier
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('suppliers').delete().eq('id', id)
    if (error) throw error
  },

  async getSuppliedProducts(supplierId: string): Promise<ProductWithCategory[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(id, name, color)')
      .eq('supplier_id', supplierId)
      .order('name', { ascending: true })

    if (error) throw error
    return (data as unknown as ProductWithCategory[]) ?? []
  },
}
