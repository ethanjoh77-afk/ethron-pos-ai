import { useTranslation } from 'react-i18next'
import { Receipt } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { useCustomerPurchaseHistory } from '../hooks/useCustomers'
import type { Customer } from '@/types/database'

const STATUS_BADGE: Record<string, 'success' | 'warning' | 'danger' | 'muted'> = {
  completed: 'success',
  held: 'warning',
  cancelled: 'muted',
  refunded: 'danger',
}

interface CustomerHistoryDialogProps {
  customer: Customer | null
  onClose: () => void
}

export function CustomerHistoryDialog({ customer, onClose }: CustomerHistoryDialogProps) {
  const { t } = useTranslation()
  const { data: sales = [], isLoading } = useCustomerPurchaseHistory(customer?.id ?? null)

  const totalSpent = sales.filter((s) => s.status === 'completed').reduce((sum, s) => sum + s.total_amount, 0)

  return (
    <Dialog
      open={!!customer}
      onClose={onClose}
      title={t('customers.history.titlePrefix', { name: customer?.name ?? '' })}
      description={t('customers.history.totalSpent', { amount: formatCurrency(totalSpent) })}
      size="lg"
    >
      {isLoading ? (
        <p className="py-10 text-sm text-muted-foreground text-center">{t('customers.history.loading')}</p>
      ) : sales.length === 0 ? (
        <div className="py-10 flex flex-col items-center text-center">
          <Receipt className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm font-medium">{t('customers.history.noPurchases')}</p>
          <p className="text-xs text-muted-foreground mt-1">{t('customers.history.noPurchasesHint')}</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {sales.map((s) => (
            <div key={s.id} className="border border-border rounded-xl p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{s.invoice_number}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(s.created_at)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(s.total_amount)}</p>
                  <Badge variant={STATUS_BADGE[s.status] ?? 'muted'}>{t(`customers.history.status.${s.status}`, s.status)}</Badge>
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-border/50 space-y-1">
                {s.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-xs text-muted-foreground">
                    <span>{item.quantity} × {item.product_name}</span>
                    <span>{formatCurrency(item.line_total)}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">{t(`customers.history.paymentMethods.${s.payment_method}`, s.payment_method)}</p>
            </div>
          ))}
        </div>
      )}
    </Dialog>
  )
}