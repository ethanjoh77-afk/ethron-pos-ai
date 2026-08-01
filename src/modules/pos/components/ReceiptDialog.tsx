import { Printer, CheckCircle2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import type { SaleWithItems } from '@/types/database'

const PAYMENT_LABELS: Record<string, string> = {
  cash: 'Fedha Taslimu',
  card: 'Kadi',
  mobile_money: 'Mobile Money',
  bank: 'Benki',
  mixed: 'Mchanganyiko',
}

export function ReceiptDialog({
  sale,
  onClose,
  onNewSale,
}: {
  sale: SaleWithItems | null
  onClose: () => void
  onNewSale: () => void
}) {
  const business = useAuthStore((s) => s.business)
  const profile = useAuthStore((s) => s.profile)

  if (!sale) return null

  function handlePrint() {
    window.print()
  }

  return (
    <Dialog open={!!sale} onClose={onClose} title="Risiti" size="sm">
      <div id="pos-receipt" className="space-y-4">
        <div className="text-center">
          <CheckCircle2 className="h-8 w-8 text-success mx-auto mb-2" />
          <p className="font-semibold">{business?.name ?? 'ETHRON POS'}</p>
          {business?.address && <p className="text-xs text-muted-foreground">{business.address}</p>}
          {business?.phone && <p className="text-xs text-muted-foreground">{business.phone}</p>}
        </div>

        <div className="text-xs text-muted-foreground flex items-center justify-between border-t border-b border-border py-2">
          <span>{sale.invoice_number}</span>
          <span>{formatDateTime(sale.created_at)}</span>
        </div>

        <div className="text-xs text-muted-foreground">
          <p>Cashier: {profile?.full_name}</p>
          {sale.customer && <p>Mteja: {sale.customer.name}</p>}
        </div>

        <div className="space-y-1.5">
          {sale.items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <div>
                <p>{item.product_name}</p>
                <p className="text-xs text-muted-foreground">
                  {item.quantity} x {formatCurrency(item.unit_price)}
                </p>
              </div>
              <span className="font-medium">{formatCurrency(item.line_total)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-border pt-2 space-y-1 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Jumla ndogo</span>
            <span>{formatCurrency(sale.subtotal)}</span>
          </div>
          {sale.discount_amount > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>Punguzo</span>
              <span>-{formatCurrency(sale.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between text-muted-foreground">
            <span>Kodi (VAT)</span>
            <span>{formatCurrency(sale.tax_amount)}</span>
          </div>
          <div className="flex justify-between font-semibold text-base border-t border-border pt-1.5 mt-1.5">
            <span>Jumla Kuu</span>
            <span>{formatCurrency(sale.total_amount)}</span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground pt-1">
            <span>Malipo</span>
            <span>{PAYMENT_LABELS[sale.payment_method] ?? sale.payment_method}</span>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground pt-2">Asante kwa ununuzi wako!</p>
      </div>

      <div className="flex gap-2 pt-4 print:hidden">
        <Button variant="outline" className="flex-1" onClick={handlePrint}>
          <Printer className="h-4 w-4" />
          Chapisha
        </Button>
        <Button className="flex-1" onClick={onNewSale}>
          Mauzo Mapya
        </Button>
      </div>
    </Dialog>
  )
}