import { supabase } from '@/lib/supabase'
import type { StockMovementType } from '@/types/database'

export type ReportGroupBy = 'day' | 'week' | 'month'

export interface DateRange {
  from: string // yyyy-mm-dd
  to: string // yyyy-mm-dd
}

export interface SalesPeriodRow {
  periodKey: string
  periodLabel: string
  transactions: number
  subtotal: number
  discount: number
  tax: number
  total: number
}

export interface ProfitPeriodRow {
  periodKey: string
  periodLabel: string
  revenue: number
  cost: number
  profit: number
  marginPct: number
}

export interface ProductPerformanceRow {
  productId: string | null
  name: string
  sku: string
  quantitySold: number
  revenue: number
  cost: number
  profit: number
}

export interface StockMovementRow {
  id: string
  createdAt: string
  productName: string
  sku: string
  movementType: StockMovementType
  quantity: number
  stockBefore: number
  stockAfter: number
  reason: string | null
  reference: string | null
}

const MONTH_LABELS_SW = [
  'Januari', 'Februari', 'Machi', 'Aprili', 'Mei', 'Juni',
  'Julai', 'Agosti', 'Septemba', 'Oktoba', 'Novemba', 'Desemba',
]

function toRangeBounds(range: DateRange) {
  const start = new Date(`${range.from}T00:00:00`)
  const end = new Date(`${range.to}T00:00:00`)
  end.setDate(end.getDate() + 1) // exclusive upper bound covers the whole "to" day
  return { startISO: start.toISOString(), endISO: end.toISOString() }
}

function periodKeyFor(date: Date, groupBy: ReportGroupBy): { key: string; label: string } {
  if (groupBy === 'day') {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    const label = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(date)
    return { key, label }
  }
  if (groupBy === 'week') {
    const d = new Date(date)
    const dayOffset = (d.getDay() + 6) % 7 // Monday = 0
    d.setDate(d.getDate() - dayOffset)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const label = `Wiki ya ${new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(d)}`
    return { key, label }
  }
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  const label = `${MONTH_LABELS_SW[date.getMonth()]} ${date.getFullYear()}`
  return { key, label }
}

export const reportsService = {
  async getSalesReport(businessId: string, range: DateRange, groupBy: ReportGroupBy): Promise<SalesPeriodRow[]> {
    const { startISO, endISO } = toRangeBounds(range)

    const { data, error } = await supabase
      .from('sales')
      .select('created_at, subtotal, discount_amount, tax_amount, total_amount')
      .eq('business_id', businessId)
      .eq('status', 'completed')
      .gte('created_at', startISO)
      .lt('created_at', endISO)
      .order('created_at', { ascending: true })

    if (error) throw error
    const rows = (data as unknown as {
      created_at: string
      subtotal: number
      discount_amount: number
      tax_amount: number
      total_amount: number
    }[]) ?? []

    const map = new Map<string, SalesPeriodRow>()
    for (const row of rows) {
      const { key, label } = periodKeyFor(new Date(row.created_at), groupBy)
      const existing = map.get(key)
      if (existing) {
        existing.transactions += 1
        existing.subtotal += row.subtotal
        existing.discount += row.discount_amount
        existing.tax += row.tax_amount
        existing.total += row.total_amount
      } else {
        map.set(key, {
          periodKey: key,
          periodLabel: label,
          transactions: 1,
          subtotal: row.subtotal,
          discount: row.discount_amount,
          tax: row.tax_amount,
          total: row.total_amount,
        })
      }
    }

    return Array.from(map.values()).sort((a, b) => a.periodKey.localeCompare(b.periodKey))
  },

  async getProfitReport(businessId: string, range: DateRange, groupBy: ReportGroupBy): Promise<ProfitPeriodRow[]> {
    const { startISO, endISO } = toRangeBounds(range)

    const { data: salesData, error: salesError } = await supabase
      .from('sales')
      .select('id, created_at')
      .eq('business_id', businessId)
      .eq('status', 'completed')
      .gte('created_at', startISO)
      .lt('created_at', endISO)

    if (salesError) throw salesError
    const sales = (salesData as unknown as { id: string; created_at: string }[]) ?? []
    if (sales.length === 0) return []

    const saleDateById = new Map(sales.map((s) => [s.id, s.created_at]))

    const { data: itemsData, error: itemsError } = await supabase
      .from('sale_items')
      .select('sale_id, product_id, quantity, line_total')
      .in('sale_id', sales.map((s) => s.id))

    if (itemsError) throw itemsError
    const items = (itemsData as unknown as {
      sale_id: string
      product_id: string | null
      quantity: number
      line_total: number
    }[]) ?? []

    const productIds = Array.from(new Set(items.map((i) => i.product_id).filter((id): id is string => !!id)))
    const buyingPriceById = new Map<string, number>()
    if (productIds.length > 0) {
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('id, buying_price')
        .in('id', productIds)
      if (productsError) throw productsError
      for (const p of (productsData as unknown as { id: string; buying_price: number }[]) ?? []) {
        buyingPriceById.set(p.id, p.buying_price)
      }
    }

    const map = new Map<string, ProfitPeriodRow>()
    for (const item of items) {
      const saleDate = saleDateById.get(item.sale_id)
      if (!saleDate) continue
      const { key, label } = periodKeyFor(new Date(saleDate), groupBy)
      const buyingPrice = item.product_id ? buyingPriceById.get(item.product_id) ?? 0 : 0
      const cost = buyingPrice * item.quantity
      const profit = item.line_total - cost

      const existing = map.get(key)
      if (existing) {
        existing.revenue += item.line_total
        existing.cost += cost
        existing.profit += profit
      } else {
        map.set(key, { periodKey: key, periodLabel: label, revenue: item.line_total, cost, profit, marginPct: 0 })
      }
    }

    return Array.from(map.values())
      .map((row) => ({ ...row, marginPct: row.revenue > 0 ? (row.profit / row.revenue) * 100 : 0 }))
      .sort((a, b) => a.periodKey.localeCompare(b.periodKey))
  },

  async getProductPerformance(businessId: string, range: DateRange): Promise<ProductPerformanceRow[]> {
    const { startISO, endISO } = toRangeBounds(range)

    const { data: salesData, error: salesError } = await supabase
      .from('sales')
      .select('id')
      .eq('business_id', businessId)
      .eq('status', 'completed')
      .gte('created_at', startISO)
      .lt('created_at', endISO)

    if (salesError) throw salesError
    const saleIds = ((salesData as unknown as { id: string }[]) ?? []).map((s) => s.id)
    if (saleIds.length === 0) return []

    const { data: itemsData, error: itemsError } = await supabase
      .from('sale_items')
      .select('product_id, product_name, sku, quantity, line_total')
      .in('sale_id', saleIds)

    if (itemsError) throw itemsError
    const items = (itemsData as unknown as {
      product_id: string | null
      product_name: string
      sku: string
      quantity: number
      line_total: number
    }[]) ?? []

    const productIds = Array.from(new Set(items.map((i) => i.product_id).filter((id): id is string => !!id)))
    const buyingPriceById = new Map<string, number>()
    if (productIds.length > 0) {
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('id, buying_price')
        .in('id', productIds)
      if (productsError) throw productsError
      for (const p of (productsData as unknown as { id: string; buying_price: number }[]) ?? []) {
        buyingPriceById.set(p.id, p.buying_price)
      }
    }

    const map = new Map<string, ProductPerformanceRow>()
    for (const item of items) {
      const key = item.product_id ?? item.sku
      const buyingPrice = item.product_id ? buyingPriceById.get(item.product_id) ?? 0 : 0
      const cost = buyingPrice * item.quantity
      const existing = map.get(key)
      if (existing) {
        existing.quantitySold += item.quantity
        existing.revenue += item.line_total
        existing.cost += cost
        existing.profit += item.line_total - cost
      } else {
        map.set(key, {
          productId: item.product_id,
          name: item.product_name,
          sku: item.sku,
          quantitySold: item.quantity,
          revenue: item.line_total,
          cost,
          profit: item.line_total - cost,
        })
      }
    }

    return Array.from(map.values()).sort((a, b) => b.quantitySold - a.quantitySold)
  },

  async getStockMovements(businessId: string, range: DateRange, movementType?: StockMovementType): Promise<StockMovementRow[]> {
    const { startISO, endISO } = toRangeBounds(range)
    let query = supabase
      .from('stock_movements')
      .select('id, created_at, movement_type, quantity, stock_before, stock_after, reason, reference, product:products(name, sku)')
      .eq('business_id', businessId)
      .gte('created_at', startISO)
      .lt('created_at', endISO)

    if (movementType) {
      query = query.eq('movement_type', movementType)
    }

    const { data, error } = await query.order('created_at', { ascending: false })
    if (error) throw error

    return ((data as unknown as {
      id: string
      created_at: string
      movement_type: StockMovementType
      quantity: number
      stock_before: number
      stock_after: number
      reason: string | null
      reference: string | null
      product: { name: string; sku: string } | null
    }[]) ?? []).map((r) => ({
      id: r.id,
      createdAt: r.created_at,
      productName: r.product?.name ?? '—',
      sku: r.product?.sku ?? '—',
      movementType: r.movement_type,
      quantity: r.quantity,
      stockBefore: r.stock_before,
      stockAfter: r.stock_after,
      reason: r.reason,
      reference: r.reference,
    }))
  },
}