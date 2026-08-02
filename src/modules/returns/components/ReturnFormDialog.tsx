import { useMemo, useState } from 'react'
import { Minus, Plus, Search, ArrowLeft, Loader2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { useCompletedSales, useAlreadyReturnedMap, useCreateReturn } from '../hooks/useReturns'
import { RETURN_REASONS } from '../constants'
import type { SaleWithItems } from '@/types/database'

export function ReturnFormDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data: sales = [], isLoading: salesLoading } = useCompletedSales()
  const createReturn = useCreateReturn()

  const [search, setSearch] = useState('')
  const [selectedSale, setSelectedSale] = useState<SaleWithItems | null>(null)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [reason, setReason] = useState('')

  const { data: alreadyReturned = {} } = useAlreadyReturnedMap(selectedSale?.id ?? null)

  const filteredSales = useMemo(() => {
    if (!search) return sales.slice(0, 30)
    const q = search.toLowerCase()
    return sales
      .filter((s) => s.invoice_number.toLowerCase().includes(q) || (s.customer?.name ?? '').toLowerCase().includes(q))
      .slice(0, 30)
  }, [sales, search])

  function reset() {
    setSearch('')
    setSelectedSale(null)
    setQuantities({})
    setReason('')
  }

  function handleClose() {
    reset()
    onClose()
  }

  function selectSale(sale: SaleWithItems) {
    setSelectedSale(sale)
    setQuantities({})
  }

  function maxReturnable(saleItemId: string, originalQty: number) {
    return Math.max(originalQty - (alreadyReturned[saleItemId] ?? 0), 0)
  }

  function changeQuantity(saleItemId: string, delta: number, originalQty: number) {
    setQuantities((prev) => {
      const current = prev[saleItemId] ?? 0
      const max = maxReturnable(saleItemId, originalQty)
      const next = Math.max(0, Math.min(current + delta, max))
      return { ...prev, [saleItemId]: next }
    })
  }

  const selectedItems = Object.entries(quantities).filter(([, qty]) => qty > 0)
  const totalRefund =
    selectedSale?.items.reduce((sum, item) => sum + (quantities[item.id] ?? 0) * item.unit_price, 0) ?? 0

  async function handleSubmit() {
    if (!selectedSale || selectedItems.length === 0 || !reason) return

    await createReturn.mutateAsync({
      saleId: selectedSale.id,
      items: selectedItems.map(([sale_item_id, quantity]) => ({ sale_item_id, quantity })),
      reason,
    })

    handleClose()
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={selectedSale ? `Marejesho — ${selectedSale.invoice_number}` : 'Chagua Mauzo ya Kurudisha'}
      size="lg"
    >
      {!selectedSale ? (
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tafuta kwa namba ya invoice au jina la mteja..."
              className="pl-10"
              autoFocus
            />
          </div>

          <div className="max-h-[50vh] overflow-y-auto space-y-1.5">
            {salesLoading ? (
              <p className="text-sm text-muted-foreground text-center py-8">Inapakia...</p>
            ) : filteredSales.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Hakuna mauzo yanayolingana</p>
            ) : (
              filteredSales.map((sale) => (
                <button
                  key={sale.id}
                  onClick={() => selectSale(sale)}
                  className="w-full text-left rounded-xl border border-border p-3 hover:bg-muted transition flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium">{sale.invoice_number}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(sale.created_at)}
                      {sale.customer && ` · ${sale.customer.name}`}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">{formatCurrency(sale.total_amount)}</span>
                </button>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <button
            onClick={() => setSelectedSale(null)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Chagua mauzo mengine
          </button>

          <div>
            <label className="text-xs font-medium text-foreground/80 mb-1.5 block">Sababu ya Marejesho *</label>
            <Select value={reason} onChange={(e) => setReason(e.target.value)} required>
              <option value="">Chagua sababu</option>
              {RETURN_REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="text-xs font-medium text-foreground/80 mb-1.5 block">Chagua Bidhaa za Kurudisha *</label>
            <div className="border border-border rounded-xl divide-y divide-border max-h-[40vh] overflow-y-auto">
              {selectedSale.items.map((item) => {
                const max = maxReturnable(item.id, item.quantity)
                const qty = quantities[item.id] ?? 0

                return (
                  <div key={item.id} className="p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{item.product_name}</p>
                      <p className="text-xs text-muted-foreground">
                        Aliuziwa {item.quantity} × {formatCurrency(item.unit_price)}
                        {max < item.quantity && ` · Tayari zimerudishwa ${item.quantity - max}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm w-16 text-right text-muted-foreground">
                        {qty} / {max}
                      </span>
                      <button
                        onClick={() => changeQuantity(item.id, -1, item.quantity)}
                        disabled={qty <= 0}
                        className="h-7 w-7 rounded-md border border-border flex items-center justify-center hover:bg-muted disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => changeQuantity(item.id, 1, item.quantity)}
                        disabled={qty >= max}
                        className="h-7 w-7 rounded-md border border-border flex items-center justify-center hover:bg-muted disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {selectedItems.length > 0 && (
            <div className="rounded-xl bg-muted/50 p-3 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Jumla ya Marejesho ({selectedItems.length} bidhaa)</span>
              <span className="font-semibold">{formatCurrency(totalRefund)}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button variant="ghost" onClick={handleClose}>
              Ghairi
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={selectedItems.length === 0 || !reason || createReturn.isPending}
            >
              {createReturn.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Kamilisha Marejesho
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  )
}