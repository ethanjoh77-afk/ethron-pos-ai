import { supabase } from '@/lib/supabase'
import type { StockMovementType, StockMovementWithProduct } from '@/types/database'

export const inventoryService = {
  async listMovements(businessId: string, limit = 100): Promise<StockMovementWithProduct[]> {
    const { data, error } = await supabase
      .from('stock_movements')
      .select('*, product:products(id, name, sku)')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return (data as unknown as StockMovementWithProduct[]) ?? []
  },

  async listMovementsForProduct(productId: string): Promise<StockMovementWithProduct[]> {
    const { data, error } = await supabase
      .from('stock_movements')
      .select('*, product:products(id, name, sku)')
      .eq('product_id', productId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as StockMovementWithProduct[]) ?? []
  },

  /**
   * Records a stock movement via the apply_stock_movement RPC, which keeps
   * products.current_stock and the movement ledger atomically in sync.
   * quantity should be positive for stock_in and negative for stock_out.
   */
  async recordMovement(params: {
    productId: string
    movementType: StockMovementType
    quantity: number
    reason?: string
    reference?: string
  }) {
    const { data, error } = await supabase.rpc('apply_stock_movement', {
      p_product_id: params.productId,
      p_movement_type: params.movementType,
      p_quantity: params.quantity,
      p_reason: params.reason ?? null,
      p_reference: params.reference ?? null,
    } as never)

    if (error) throw error
    return data
  },
}
