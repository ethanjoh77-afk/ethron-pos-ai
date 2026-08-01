import { supabase } from '@/lib/supabase'
import type { Customer, SaleWithItems } from '@/types/database'

export interface CustomerInput {
  name: string
  phone?: string | null
  email?: string | null
  is_active?: boolean
}

export interface CustomerWithStats extends Customer {
  totalSpent: number
  totalOrders: number
  lastPurchaseAt: string | null
}

export const customersService = {
  async list(businessId: string): Promise<CustomerWithStats[]> {
    const { data: customersData, error: customersError } = await supabase
      .from('customers')
      .select('*')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false })

    if (customersError) throw customersError
    const customers = (customersData as unknown as Customer[]) ?? []
    if (customers.length === 0) return []

    const { data: salesData, error: salesError } = await supabase
      .from('sales')
      .select('customer_id, total_amount, created_at')
      .eq('business_id', businessId)
      .eq('status', 'completed')
      .not('customer_id', 'is', null)

    if (salesError) throw salesError
    const sales = (salesData as unknown as { customer_id: string; total_amount: number; created_at: string }[]) ?? []

    const statsByCustomer = new Map<string, { totalSpent: number; totalOrders: number; lastPurchaseAt: string | null }>()
    for (const s of sales) {
      const existing = statsByCustomer.get(s.customer_id)
      if (existing) {
        existing.totalSpent += s.total_amount
        existing.totalOrders += 1
        if (!existing.lastPurchaseAt || s.created_at > existing.lastPurchaseAt) existing.lastPurchaseAt = s.created_at
      } else {
        statsByCustomer.set(s.customer_id, { totalSpent: s.total_amount, totalOrders: 1, lastPurchaseAt: s.created_at })
      }
    }

    return customers.map((c) => {
      const stats = statsByCustomer.get(c.id)
      return {
        ...c,
        totalSpent: stats?.totalSpent ?? 0,
        totalOrders: stats?.totalOrders ?? 0,
        lastPurchaseAt: stats?.lastPurchaseAt ?? null,
      }
    })
  },

  async create(businessId: string, input: CustomerInput): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .insert({ ...input, business_id: businessId } as never)
      .select('*')
      .single()
    if (error) throw error
    return data as unknown as Customer
  },

  async update(id: string, input: Partial<CustomerInput>): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .update(input as never)
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw error
    return data as unknown as Customer
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('customers').delete().eq('id', id)
    if (error) throw error
  },

  async getPurchaseHistory(customerId: string): Promise<SaleWithItems[]> {
    const { data, error } = await supabase
      .from('sales')
      .select('*, items:sale_items(*), customer:customers(id, name, phone)')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as unknown as SaleWithItems[]) ?? []
  },
}