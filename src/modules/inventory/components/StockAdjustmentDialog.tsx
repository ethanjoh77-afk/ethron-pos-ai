import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useProducts } from '@/modules/products/hooks/useProducts'
import { useRecordStockMovement } from '../hooks/useInventory'
import type { StockMovementType } from '@/types/database'

type AdjustmentMovementType = Extract<StockMovementType, 'stock_in' | 'stock_out' | 'adjustment'>

export function StockAdjustmentDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const { data: products = [] } = useProducts()
  const recordMovement = useRecordStockMovement()

  const MOVEMENT_LABELS: Record<AdjustmentMovementType, string> = {
    stock_in: t('inventory.dialog.movementStockIn'),
    stock_out: t('inventory.dialog.movementStockOut'),
    adjustment: t('inventory.dialog.movementAdjustment'),
  }

  const [productId, setProductId] = useState('')
  const [movementType, setMovementType] = useState<AdjustmentMovementType>('stock_in')
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [reference, setReference] = useState('')

  const selectedProduct = products.find((p) => p.id === productId)

  function resetAndClose() {
    setProductId('')
    setMovementType('stock_in')
    setAmount('')
    setReason('')
    setReference('')
    onClose()
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!productId || !amount) return

    const numericAmount = parseFloat(amount)
    if (isNaN(numericAmount) || numericAmount <= 0) return

    let quantity = numericAmount
    let type: AdjustmentMovementType = movementType

    if (movementType === 'stock_out') {
      quantity = -numericAmount
    } else if (movementType === 'adjustment' && selectedProduct) {
      // "Marekebisho" sets stock to an exact target value
      quantity = numericAmount - selectedProduct.current_stock
      type = 'adjustment'
    }

    await recordMovement.mutateAsync({
      product_id: productId,
      movement_type: type,
      quantity,
      reason: reason || undefined,
      reference: reference || undefined,
    })

    resetAndClose()
  }

  return (
    <Dialog open={open} onClose={resetAndClose} title={t('inventory.dialog.title')} description={t('inventory.dialog.description')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label>{t('inventory.dialog.product')}</Label>
          <Select value={productId} onChange={(e) => setProductId(e.target.value)} required>
            <option value="">{t('inventory.dialog.selectProduct')}</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku}) — {t('inventory.dialog.currentStockOption', { stock: p.current_stock })}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label>{t('inventory.dialog.movementType')}</Label>
          <Select value={movementType} onChange={(e) => setMovementType(e.target.value as AdjustmentMovementType)}>
            {(Object.entries(MOVEMENT_LABELS) as [AdjustmentMovementType, string][]).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label>
            {movementType === 'adjustment' ? t('inventory.dialog.newStockQuantity') : t('inventory.dialog.quantity')}
          </Label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          {movementType === 'adjustment' && selectedProduct && (
            <p className="text-xs text-muted-foreground mt-1">
              {t('inventory.dialog.currentToNew', { current: selectedProduct.current_stock, next: amount || '—' })}
            </p>
          )}
        </div>

        <div>
          <Label>{t('inventory.dialog.reason')}</Label>
          <Textarea
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t('inventory.dialog.reasonPlaceholder')}
          />
        </div>

        <div>
          <Label>{t('inventory.dialog.reference')}</Label>
          <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder={t('inventory.dialog.referencePlaceholder')} />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button type="button" variant="ghost" onClick={resetAndClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={recordMovement.isPending}>
            {recordMovement.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {t('common.save')}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}