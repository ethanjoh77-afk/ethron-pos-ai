import { supabase } from '@/lib/supabase'

export interface PurchaseItemInput {
  productId: string
  quantity: number
  unitCost: number
}

export interface RecordPurchaseInput {
  supplierId?: string | null
  reference?: string
  note?: string | null
  updateBuyingPrice: boolean
  items: PurchaseItemInput[]
}

export interface PurchaseLineRow {
  movementId: string
  productId: string
  productName: string
  sku: string
  quantity: number
  currentBuyingPrice: number
  lineCost: number
}

export interface PurchaseBatchRow {
  reference: string
  createdAt: string
  supplierNames: string[]
  itemCount: number
  totalQuantity: number
  totalCost: number
  items: PurchaseLineRow[]
}

export const purchasesService = {
  /**
   * Records a purchase by applying one `stock_in` movement per line item via the
   * existing `apply_stock_movement` RPC (same one Inventory uses), so
   * products.current_stock and the stock_movements ledger stay in sync.
   *
   * IMPORTANT: stock_movements has no unit_cost column, so the unit cost entered
   * here is only preserved going forward if `updateBuyingPrice` is true (it
   * overwrites products.buying_price). If false, the cost typed in this form is
   * NOT stored anywhere — history will fall back to the product's current buying
   * price, same limitation as the Profit report.
   */
  async recordPurchase(businessId: string, input: RecordPurchaseInput): Promise<string> {
    const reference = input.reference?.trim() || `PO-${Date.now()}`

    for (const item of input.items) {
      const { error } = await supabase.rpc('apply_stock_movement', {
        p_product_id: item.productId,
        p_movement_type: 'stock_in',
        p_quantity: item.quantity,
        p_reason: input.note?.trim() || null,
        p_reference: reference,
      } as never)
      if (error) throw error

      if (input.updateBuyingPrice) {
        const { error: updateError } = await supabase
          .from('products')
          .update({ buying_price: item.unitCost } as never)
          .eq('id', item.productId)
          .eq('business_id', businessId)
        if (updateError) throw updateError
      }
    }

    return reference
  },

  /**
   * Reconstructs purchase batches from the stock_movements ledger (movement_type
   * = 'stock_in'), grouped by reference. There is no dedicated purchases table.
   * Cost per line uses the product's CURRENT buying_price, not the price at the
   * time of purchase (that value isn't persisted per-movement).
   */
  async listPurchaseBatches(businessId: string): Promise<PurchaseBatchRow[]> {
    const { data, error } = await supabase
      .from('stock_movements')
      .select('id, created_at, quantity, reference, product:products(id, name, sku, buying_price, supplier:suppliers(name))')
      .eq('business_id', businessId)
      .eq('movement_type', 'stock_in')
      .order('created_at', { ascending: false })

    if (error) throw error
    const rows = (data as unknown as {
      id: string
      created_at: string
      quantity: number
      reference: string | null
      product: { id: string; name: string; sku: string; buying_price: number; supplier: { name: string } | null } | null
    }[]) ?? []

    const map = new Map<string, PurchaseBatchRow>()
    for (const r of rows) {
      const key = r.reference ?? r.id
      const lineCost = (r.product?.buying_price ?? 0) * r.quantity
      const line: PurchaseLineRow = {
        movementId: r.id,
        productId: r.product?.id ?? '',
        productName: r.product?.name ?? '—',
        sku: r.product?.sku ?? '—',
        quantity: r.quantity,
        currentBuyingPrice: r.product?.buying_price ?? 0,
        lineCost,
      }
      const supplierName = r.product?.supplier?.name

      const existing = map.get(key)
      if (existing) {
        existing.itemCount += 1
        existing.totalQuantity += r.quantity
        existing.totalCost += lineCost
        existing.items.push(line)
        if (supplierName && !existing.supplierNames.includes(supplierName)) existing.supplierNames.push(supplierName)
        if (r.created_at < existing.createdAt) existing.createdAt = r.created_at
      } else {
        map.set(key, {
          reference: r.reference ?? '—',
          createdAt: r.created_at,
          supplierNames: supplierName ? [supplierName] : [],
          itemCount: 1,
          totalQuantity: r.quantity,
          totalCost: lineCost,
          items: [line],
        })
      }
    }

    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
}
