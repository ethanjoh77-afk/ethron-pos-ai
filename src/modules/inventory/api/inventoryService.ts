import { supabase } from '@/lib/supabase'
import type { StockMovement, StockMovementWithProduct } from '@/types/database'

export interface StockMovementInput {
  product_id: string
  movement_type: 'stock_in' | 'stock_out' | 'adjustment'
  quantity: number
  reason?: string
  reference?: string
}

export const inventoryService = {
  async getMovements(businessId: string, productId?: string): Promise<StockMovementWithProduct[]> {
    let query = supabase
      .from('stock_movements')
      .select('*, product:products(id, name, sku)')
      .eq('business_id', businessId)

    if (productId) {
      query = query.eq('product_id', productId)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as StockMovementWithProduct[]) ?? []
  },

  async recordMovement(_businessId: string, input: StockMovementInput): Promise<StockMovement> {
    const { data, error } = await supabase.rpc('apply_stock_movement', {
      p_product_id: input.product_id,
      p_movement_type: input.movement_type,
      p_quantity: input.quantity,
      p_reason: input.reason,
      p_reference: input.reference,
    } as never)

    if (error) throw error
    return data as unknown as StockMovement
  },
}
