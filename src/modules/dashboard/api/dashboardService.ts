import { supabase } from '@/lib/supabase'

export interface DashboardTopProduct {
  productId: string | null
  name: string
  sku: string
  quantitySold: number
  revenue: number
}

export interface DashboardWeeklyPoint {
  label: string
  total: number
}

export interface DashboardRecentSale {
  id: string
  invoiceNumber: string
  totalAmount: number
  paymentMethod: string
  customerName: string | null
  createdAt: string
}

export interface DashboardLowStockItem {
  id: string
  name: string
  sku: string
  currentStock: number
  minStock: number
}

export interface DashboardSummary {
  todaySales: number
  todayProfit: number
  todayTransactions: number
  monthRevenue: number

  totalProducts: number
  totalCategories: number
  stockValue: number
  lowStockCount: number
  outOfStockCount: number

  lowStockProducts: DashboardLowStockItem[]
  topProducts: DashboardTopProduct[]
  weeklySales: DashboardWeeklyPoint[]
  recentSales: DashboardRecentSale[]
}

const WEEKDAY_LABELS_SW = ['Jumapili', 'Jumatatu', 'Jumanne', 'Jumatano', 'Alhamisi', 'Ijumaa', 'Jumamosi']

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export const dashboardService = {
  async getSummary(businessId: string): Promise<DashboardSummary> {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const since32Days = new Date()
    since32Days.setDate(since32Days.getDate() - 32)

    // 1. Products — powers stock value, low/out-of-stock, category count, and profit lookups
    const { data: productsData, error: productsError } = await supabase
      .from('products')
      .select('id, name, sku, current_stock, min_stock, buying_price, category_id, status')
      .eq('business_id', businessId)

    if (productsError) throw productsError
    const products = (productsData as unknown as {
      id: string
      name: string
      sku: string
      current_stock: number
      min_stock: number
      buying_price: number
      category_id: string | null
      status: string
    }[]) ?? []

    const buyingPriceById = new Map(products.map((p) => [p.id, p.buying_price]))

    const lowStock = products.filter((p) => p.current_stock > 0 && p.current_stock <= p.min_stock)
    const outOfStock = products.filter((p) => p.current_stock <= 0)
    const stockValue = products.reduce((sum, p) => sum + p.buying_price * p.current_stock, 0)
    const categoryIds = new Set(products.map((p) => p.category_id).filter(Boolean))

    // 2. Completed sales in the last ~32 days — covers today, this month, and the 7-day chart
    const { data: salesData, error: salesError } = await supabase
      .from('sales')
      .select('id, created_at, total_amount, invoice_number, payment_method, customer:customers(name)')
      .eq('business_id', businessId)
      .eq('status', 'completed')
      .gte('created_at', since32Days.toISOString())
      .order('created_at', { ascending: false })

    if (salesError) throw salesError
    const sales = (salesData as unknown as {
      id: string
      created_at: string
      total_amount: number
      invoice_number: string
      payment_method: string
      customer: { name: string } | null
    }[]) ?? []

    const todaySalesRows = sales.filter((s) => isSameDay(new Date(s.created_at), now))
    const todaySales = todaySalesRows.reduce((sum, s) => sum + s.total_amount, 0)
    const todayTransactions = todaySalesRows.length

    const monthRevenue = sales
      .filter((s) => new Date(s.created_at) >= startOfMonth)
      .reduce((sum, s) => sum + s.total_amount, 0)

    // 3. Weekly chart — last 7 calendar days
    const weeklySales: DashboardWeeklyPoint[] = []
    for (let i = 6; i >= 0; i--) {
      const day = new Date()
      day.setDate(day.getDate() - i)
      const dayTotal = sales
        .filter((s) => isSameDay(new Date(s.created_at), day))
        .reduce((sum, s) => sum + s.total_amount, 0)
      weeklySales.push({ label: WEEKDAY_LABELS_SW[day.getDay()].slice(0, 3), total: dayTotal })
    }

    // 4. Today's profit — needs sale_items for today's sales, priced against current buying_price
    let todayProfit = 0
    if (todaySalesRows.length > 0) {
      const { data: todayItems, error: itemsError } = await supabase
        .from('sale_items')
        .select('product_id, quantity, unit_price')
        .in(
          'sale_id',
          todaySalesRows.map((s) => s.id)
        )

      if (itemsError) throw itemsError

      for (const item of (todayItems as unknown as { product_id: string | null; quantity: number; unit_price: number }[]) ?? []) {
        const buyingPrice = item.product_id ? buyingPriceById.get(item.product_id) ?? 0 : 0
        todayProfit += item.quantity * (item.unit_price - buyingPrice)
      }
    }

    // 5. Top selling products — aggregate sale_items across the fetched window
    const topProductsMap = new Map<string, DashboardTopProduct>()
    if (sales.length > 0) {
      const { data: allItems, error: allItemsError } = await supabase
        .from('sale_items')
        .select('product_id, product_name, sku, quantity, line_total')
        .in(
          'sale_id',
          sales.map((s) => s.id)
        )

      if (allItemsError) throw allItemsError

      for (const item of (allItems as unknown as {
        product_id: string | null
        product_name: string
        sku: string
        quantity: number
        line_total: number
      }[]) ?? []) {
        const key = item.product_id ?? item.sku
        const existing = topProductsMap.get(key)
        if (existing) {
          existing.quantitySold += item.quantity
          existing.revenue += item.line_total
        } else {
          topProductsMap.set(key, {
            productId: item.product_id,
            name: item.product_name,
            sku: item.sku,
            quantitySold: item.quantity,
            revenue: item.line_total,
          })
        }
      }
    }

    const topProducts = Array.from(topProductsMap.values())
      .sort((a, b) => b.quantitySold - a.quantitySold)
      .slice(0, 5)

    // 6. Recent sales — most recent 8
    const recentSales: DashboardRecentSale[] = sales.slice(0, 8).map((s) => ({
      id: s.id,
      invoiceNumber: s.invoice_number,
      totalAmount: s.total_amount,
      paymentMethod: s.payment_method,
      customerName: s.customer?.name ?? null,
      createdAt: s.created_at,
    }))

    return {
      todaySales,
      todayProfit,
      todayTransactions,
      monthRevenue,
      totalProducts: products.length,
      totalCategories: categoryIds.size,
      stockValue,
      lowStockCount: lowStock.length,
      outOfStockCount: outOfStock.length,
      lowStockProducts: lowStock.slice(0, 6).map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        currentStock: p.current_stock,
        minStock: p.min_stock,
      })),
      topProducts,
      weeklySales,
      recentSales,
    }
  },
}