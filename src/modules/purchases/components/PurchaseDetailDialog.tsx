import { Info } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import type { PurchaseBatchRow } from '../api/purchasesService'

interface PurchaseDetailDialogProps {
  batch: PurchaseBatchRow | null
  onClose: () => void
}

export function PurchaseDetailDialog({ batch, onClose }: PurchaseDetailDialogProps) {
  return (
    <Dialog
      open={!!batch}
      onClose={onClose}
      title={`Manunuzi — ${batch?.reference ?? ''}`}
      description={batch ? `${formatDateTime(batch.createdAt)} · ${batch.supplierNames.join(', ') || 'Msambazaji hajabainishwa'}` : undefined}
      size="lg"
    >
      {batch && (
        <div className="space-y-3">
          <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 rounded-xl p-3">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <p>Gharama hapa chini zinatumia bei ya SASA ya ununuzi ya kila bidhaa, si bei iliyokuwepo siku ya manunuzi haya.</p>
          </div>

          <div className="space-y-2 max-h-[50vh] overflow-y-auto">
            {batch.items.map((item) => (
              <div key={item.movementId} className="flex items-center justify-between border border-border rounded-xl p-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium truncate">{item.productName}</p>
                  <p className="text-xs text-muted-foreground font-mono">{item.sku}</p>
                </div>
                <div className="text-right shrink-0">
                  <p>{item.quantity} × {formatCurrency(item.currentBuyingPrice)}</p>
                  <p className="font-medium">{formatCurrency(item.lineCost)}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-2 border-t border-border text-sm font-semibold">
            <span>Jumla ({batch.totalQuantity} vipande)</span>
            <span>{formatCurrency(batch.totalCost)}</span>
          </div>
        </div>
      )}
    </Dialog>
  )
}
