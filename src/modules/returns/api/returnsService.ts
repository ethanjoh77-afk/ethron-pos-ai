import { supabase } from '@/lib/supabase'
import type { Return, ReturnWithItems, SaleWithItems } from '@/types/database'

export interface ReturnItemRequest {
  sale_item_id: string
  quantity: number
}

export const returnsService = {
  async listCompletedSalesForReturn(businessId: string): Promise<SaleWithItems[]> {
    const { data, error } = await supabase
      .from('sales')
      .select('*, items:sale_items(*), customer:customers(id, name, phone)')
      .eq('business_id', businessId)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as SaleWithItems[]) ?? []
  },

  async getSaleDetails(saleId: string): Promise<SaleWithItems> {
    const { data, error } = await supabase
      .from('sales')
      .select('*, items:sale_items(*), customer:customers(id, name, phone)')
      .eq('id', saleId)
      .single()

    if (error) throw error
    return data as unknown as SaleWithItems
  },

  async createReturn(
    saleId: string,
    items: ReturnItemRequest[],
    reason: string
  ): Promise<Return> {
    // Transform items to jsonb format expected by RPC
    const itemsPayload = items.map(item => ({
      sale_item_id: item.sale_item_id,
      quantity: item.quantity,
    }))

    const { data, error } = await supabase.rpc('create_return', {
      p_sale_id: saleId,
      p_items: itemsPayload,
      p_reason: reason,
    } as never)

    if (error) throw error
    return data as unknown as Return
  },

  async listReturns(businessId: string): Promise<ReturnWithItems[]> {
    const { data, error } = await supabase
      .from('returns')
      .select('*, items:return_items(*), sale:sales(id, invoice_number, total_amount, created_at)')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as ReturnWithItems[]) ?? []
  },

  async getReturnDetails(returnId: string): Promise<ReturnWithItems> {
    const { data, error } = await supabase
      .from('returns')
      .select('*, items:return_items(*), sale:sales(id, invoice_number, total_amount, created_at)')
      .eq('id', returnId)
      .single()

    if (error) throw error
    return data as unknown as ReturnWithItems
  },

  async listReturnsByInvoice(saleId: string): Promise<Return[]> {
    const { data, error } = await supabase
      .from('returns')
      .select('*')
      .eq('sale_id', saleId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as Return[]) ?? []
  },
}
