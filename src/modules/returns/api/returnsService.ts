import { supabase } from '@/lib/supabase'
import type { Return, ReturnWithItems, SaleWithItems } from '@/types/database'

export interface ReturnItemRequest {
  sale_item_id: string
  quantity: number
}

export const returnsService = {
  async listCompletedSales(businessId: string): Promise<SaleWithItems[]> {
    const { data, error } = await supabase
      .from('sales')
      .select('*, items:sale_items(*), customer:customers(id, name, phone)')
      .eq('business_id', businessId)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(200)

    if (error) throw error
    return (data as unknown as SaleWithItems[]) ?? []
  },

  async getAlreadyReturnedMap(saleId: string): Promise<Record<string, number>> {
    const { data, error } = await supabase
      .from('return_items')
      .select('sale_item_id, quantity_returned, return:returns!inner(sale_id)')
      .eq('return.sale_id', saleId)

    if (error) throw error

    const map: Record<string, number> = {}
    for (const row of (data as unknown as { sale_item_id: string; quantity_returned: number }[]) ?? []) {
      map[row.sale_item_id] = (map[row.sale_item_id] ?? 0) + row.quantity_returned
    }
    return map
  },

  async createReturn(saleId: string, items: ReturnItemRequest[], reason: string): Promise<Return> {
    const { data, error } = await supabase.rpc('create_return', {
      p_sale_id: saleId,
      p_items: items,
      p_reason: reason,
    } as never)

    if (error) throw error
    return data as unknown as Return
  },

  async list(businessId: string): Promise<ReturnWithItems[]> {
    const { data, error } = await supabase
      .from('returns')
      .select('*, items:return_items(*), sale:sales(id, invoice_number, total_amount, created_at)')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as ReturnWithItems[]) ?? []
  },
}