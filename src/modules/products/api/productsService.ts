import { supabase } from '@/lib/supabase'
import type { Category, Product, ProductWithCategory } from '@/types/database'

export interface ProductInput {
  name: string
  sku?: string // auto-generated if omitted
  barcode?: string | null
  category_id: string | null
  supplier_id?: string | null
  brand?: string | null
  buying_price: number
  selling_price: number
  min_stock: number
  max_stock?: number | null
  image_url?: string | null
  description?: string | null
  expiry_date?: string | null
  color?: string | null
  size?: string | null
  weight?: number | null
  status?: Product['status']
}

export const productsService = {
  async list(businessId: string): Promise<ProductWithCategory[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(id, name, color)')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as ProductWithCategory[]) ?? []
  },

  async getById(id: string): Promise<Product | null> {
    const { data, error } = await supabase.from('products').select('*').eq('id', id).single()
    if (error) throw error
    return data as unknown as Product
  },

  /**
   * Generates the next sequential SKU for a category, e.g. COS-0001, COS-0002.
   * Reads the highest existing sequence for the category's prefix and increments it.
   */
  async generateSku(businessId: string, categoryId: string): Promise<string> {
    const { data: category, error: categoryError } = await supabase
      .from('categories')
      .select('sku_prefix')
      .eq('id', categoryId)
      .single()

    if (categoryError || !category) throw new Error('Category not found')

    const prefix = (category as unknown as Category).sku_prefix.toUpperCase()

    const { data: existing, error } = await supabase
      .from('products')
      .select('sku')
      .eq('business_id', businessId)
      .like('sku', `${prefix}-%`)
      .order('sku', { ascending: false })
      .limit(1)

    if (error) throw error

    let nextSeq = 1
    const rows = existing as unknown as { sku: string }[] | null
    if (rows && rows.length > 0) {
      const lastSeq = parseInt(rows[0].sku.split('-').pop() ?? '0', 10)
      if (!isNaN(lastSeq)) nextSeq = lastSeq + 1
    }

    return `${prefix}-${String(nextSeq).padStart(4, '0')}`
  },

  async create(businessId: string, input: ProductInput & { sku: string; opening_stock: number }): Promise<Product> {
    const { opening_stock, ...productFields } = input

    const { data: product, error } = await supabase
      .from('products')
      .insert({ ...productFields, business_id: businessId, current_stock: 0 } as never)
      .select('*')
      .single()

    if (error) throw error

    const created = product as unknown as Product

    if (opening_stock > 0) {
      const { error: movementError } = await supabase.rpc('apply_stock_movement', {
        p_product_id: created.id,
        p_movement_type: 'opening',
        p_quantity: opening_stock,
        p_reason: 'Opening stock',
      } as never)
      if (movementError) throw movementError
    }

    return created
  },

  async update(id: string, input: Partial<ProductInput>): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .update(input as never)
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw error
    return data as unknown as Product
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) throw error
  },
}

export const categoriesService = {
  async list(businessId: string): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('business_id', businessId)
      .order('name', { ascending: true })

    if (error) throw error
    return (data as unknown as Category[]) ?? []
  },

  async create(businessId: string, name: string, skuPrefix: string, color?: string): Promise<Category> {
    const { data, error } = await supabase
      .from('categories')
      .insert({ business_id: businessId, name, sku_prefix: skuPrefix.toUpperCase(), color } as never)
      .select('*')
      .single()

    if (error) throw error
    return data as unknown as Category
  },
}