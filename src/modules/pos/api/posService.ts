import { supabase } from '@/lib/supabase'
import type { Customer, PaymentMethod, Sale, SaleStatus, SaleWithItems } from '@/types/database'
import type { CartLine } from '../store/cartStore'

export const customersService = {
  async list(businessId: string): Promise<Customer[]> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('business_id', businessId)
      .eq('is_active', true)
      .order('name', { ascending: true })

    if (error) throw error
    return (data as unknown as Customer[]) ?? []
  },

  async create(businessId: string, name: string, phone?: string): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .insert({ business_id: businessId, name, phone: phone || null } as never)
      .select('*')
      .single()

    if (error) throw error
    return data as unknown as Customer
  },
}

function toItemsPayload(lines: CartLine[]) {
  return lines.map((l) => ({
    product_id: l.productId,
    product_name: l.name,
    sku: l.sku,
    quantity: l.quantity,
    unit_price: l.unitPrice,
  }))
}

export const salesService = {
  async completeSale(params: {
    lines: CartLine[]
    customerId: string | null
    discountAmount: number
    paymentMethod: PaymentMethod
    notes: string
    status?: SaleStatus // defaults to 'completed'; pass 'held' to park the cart
  }): Promise<Sale> {
    const { data, error } = await supabase.rpc('complete_sale', {
      p_items: toItemsPayload(params.lines),
      p_customer_id: params.customerId,
      p_discount_amount: params.discountAmount,
      p_payment_method: params.paymentMethod,
      p_notes: params.notes || null,
      p_status: params.status ?? 'completed',
    } as never)

    if (error) throw error
    return data as unknown as Sale
  },

  async listHeldSales(businessId: string): Promise<SaleWithItems[]> {
    const { data, error } = await supabase
      .from('sales')
      .select('*, items:sale_items(*), customer:customers(id, name, phone)')
      .eq('business_id', businessId)
      .eq('status', 'held')
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as SaleWithItems[]) ?? []
  },

  async completeHeldSale(saleId: string, paymentMethod: PaymentMethod): Promise<Sale> {
    const { data, error } = await supabase.rpc('complete_held_sale', {
      p_sale_id: saleId,
      p_payment_method: paymentMethod,
    } as never)

    if (error) throw error
    return data as unknown as Sale
  },

  async cancelHeldSale(saleId: string): Promise<void> {
    const { error } = await supabase.rpc('cancel_held_sale', { p_sale_id: saleId } as never)
    if (error) throw error
  },

  async getReceipt(saleId: string): Promise<SaleWithItems> {
    const { data, error } = await supabase
      .from('sales')
      .select('*, items:sale_items(*), customer:customers(id, name, phone)')
      .eq('id', saleId)
      .single()

    if (error) throw error
    return data as unknown as SaleWithItems
  },
}