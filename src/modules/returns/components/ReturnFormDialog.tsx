import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Minus, Plus } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import type { SaleWithItems } from '@/types/database'
import { RETURN_REASONS } from '../constants'

interface ReturnFormDialogProps {
  isOpen: boolean
  onClose: () => void
  sale: SaleWithItems | null
  isLoading?: boolean
  onSubmit: (items: Array<{ sale_item_id: string; quantity: number }>, reason: string) => void
}

export default function ReturnFormDialog({
  isOpen,
  onClose,
  sale,
  isLoading,
  onSubmit,
}: ReturnFormDialogProps) {
  const { t, i18n } = useTranslation()
  const [reason, setReason] = useState('')
  const [returnItems, setReturnItems] = useState<Record<string, number>>({})

  useEffect(() => {
    if (sale?.items) {
      const initial: Record<string, number> = {}
      sale.items.forEach(item => {
        initial[item.id] = 0
      })
      setReturnItems(initial)
    }
  }, [sale])

  const handleReset = () => {
    setReason('')
    setReturnItems({})
  }

  const handleClose = () => {
    handleReset()
    onClose()
  }

  const handleQuantityChange = (itemId: string, delta: number) => {
    setReturnItems(prev => {
      const current = prev[itemId] || 0
      const saleItem = sale?.items?.find(item => item.id === itemId)
      const maxReturnQty = saleItem?.quantity || 0
      const newQty = Math.max(0, Math.min(current + delta, maxReturnQty))
      return { ...prev, [itemId]: newQty }
    })
  }

  const handleSubmit = () => {
    const items = Object.entries(returnItems)
      .filter(([, qty]) => qty > 0)
      .map(([itemId, qty]) => ({
        sale_item_id: itemId,
        quantity: qty,
      }))

    if (!items.length) {
      alert(t('returns.selectItems'))
      return
    }

    if (!reason.trim()) {
      alert(t('returns.selectReason'))
      return
    }

    onSubmit(items, reason)
    handleReset()
  }

  const totalReturnValue = sale?.items?.reduce((sum, item) => {
    const qty = returnItems[item.id] || 0
    return sum + qty * item.unit_price
  }, 0) ?? 0

  const hasSomethingSelected = Object.values(returnItems).some(qty => qty > 0)

  return (
    <Dialog open={isOpen} onOpenChange={isOpen ? undefined : handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('returns.createReturn')}</DialogTitle>
          <DialogDescription>
            {sale ? (
              <span>
                {t('returns.invoice')}: <strong>{sale.invoice_number}</strong>
              </span>
            ) : null}
          </DialogDescription>
        </DialogHeader>

        {sale ? (
          <div className="space-y-4">
            {/* Reason Select */}
            <div>
              <label className="block text-sm font-medium mb-1">
                {t('returns.reason')} <span className="text-red-500">*</span>
              </label>
              <Select value={reason} onChange={e => setReason(e.target.value)}>
                <option value="">{t('common.select')}</option>
                {RETURN_REASONS.map(r => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </Select>
            </div>

            {/* Items to Return */}
            <div>
              <label className="block text-sm font-medium mb-2">
                {t('returns.selectItems')} <span className="text-red-500">*</span>
              </label>
              <div className="border rounded-lg overflow-hidden bg-slate-50">
                {sale.items?.length ? (
                  <div className="divide-y">
                    {sale.items.map(item => (
                      <div key={item.id} className="p-3 hover:bg-slate-100 transition">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="font-medium text-sm">{item.product_name}</div>
                            <div className="text-xs text-slate-500">
                              SKU: {item.sku}
                            </div>
                            <div className="text-xs text-slate-600 mt-1">
                              {t('common.unitPrice')}: {item.unit_price.toFixed(2)} × {item.quantity} = {item.line_total.toFixed(2)}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-sm text-slate-600 w-12 text-right">
                              {returnItems[item.id] || 0} / {item.quantity}
                            </span>
                            <div className="flex gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 w-7 p-0"
                                onClick={() => handleQuantityChange(item.id, -1)}
                              >
                                <Minus className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 w-7 p-0"
                                onClick={() => handleQuantityChange(item.id, 1)}
                                disabled={(returnItems[item.id] || 0) >= item.quantity}
                              >
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-slate-500">{t('common.noData')}</div>
                )}
              </div>
            </div>

            {/* Summary */}
            {hasSomethingSelected && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-700">{t('returns.totalReturnValue')}:</span>
                  <span className="font-semibold">{totalReturnValue.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>{t('returns.itemsToReturn')}:</span>
                  <span>
                    {Object.values(returnItems).filter(qty => qty > 0).length} {t('common.items')}
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-500">{t('common.noData')}</div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || !hasSomethingSelected || !reason}>
            {isLoading ? t('common.processing') : t('returns.processReturn')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
