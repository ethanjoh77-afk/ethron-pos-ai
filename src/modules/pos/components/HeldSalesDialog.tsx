import { useTranslation } from 'react-i18next'
import { PauseCircle, Play, CheckCircle2, XCircle } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { useHeldSales, useCancelHeldSale, useCompleteHeldSale } from '../hooks/usePos'
import { useCartStore } from '../store/cartStore'
import type { SaleWithItems } from '@/types/database'

export function HeldSalesDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const { data: heldSales = [], isLoading } = useHeldSales()
  const cancelHeld = useCancelHeldSale()
  const completeHeld = useCompleteHeldSale()

  const addProduct = useCartStore((s) => s.addProduct)
  const clearCart = useCartStore((s) => s.clear)

  function resumeIntoCart(sale: SaleWithItems) {
    clearCart()
    for (const item of sale.items) {
      if (!item.product_id) continue
      // addProduct expects a ProductWithCategory-shaped object; we only need
      // the fields it actually reads (id, selling_price, current_stock, name, sku)
      for (let i = 0; i < item.quantity; i++) {
        addProduct({
          id: item.product_id,
          name: item.product_name,
          sku: item.sku,
          selling_price: item.unit_price,
          current_stock: item.quantity, // resumed cart shouldn't be capped below its own qty
        } as never)
      }
    }
    cancelHeld.mutate(sale.id) // the held record is replaced by a fresh cart in progress
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title={t('pos.heldSalesTitle')} size="lg">
      {isLoading ? (
        <div className="py-10 text-center text-sm text-muted-foreground">{t('common.loading')}</div>
      ) : heldSales.length === 0 ? (
        <div className="py-10 flex flex-col items-center text-center text-muted-foreground">
          <PauseCircle className="h-8 w-8 mb-2" />
          <p className="text-sm">{t('pos.noHeldSales')}</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {heldSales.map((sale) => (
            <div key={sale.id} className="rounded-xl border border-border p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{sale.invoice_number}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(sale.created_at)}</p>
                </div>
                <p className="text-sm font-semibold">{formatCurrency(sale.total_amount)}</p>
              </div>
              <p className="text-xs text-muted-foreground">
                {t('pos.itemsCount', { count: sale.items.length })}
                {sale.customer && ` · ${sale.customer.name}`}
              </p>
              <div className="flex gap-2 pt-1">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => resumeIntoCart(sale)}>
                  <Play className="h-3.5 w-3.5" />
                  {t('pos.resumeCart')}
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  className="flex-1"
                  onClick={() => completeHeld.mutate({ saleId: sale.id, paymentMethod: 'cash' })}
                  disabled={completeHeld.isPending}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t('pos.completeCash')}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="hover:text-danger"
                  onClick={() => cancelHeld.mutate(sale.id)}
                  disabled={cancelHeld.isPending}
                >
                  <XCircle className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Dialog>
  )
}