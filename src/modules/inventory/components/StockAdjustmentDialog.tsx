import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useProducts } from '@/modules/products/hooks/useProducts'
import { useRecordStockMovement } from '../hooks/useInventory'
import type { StockMovementType } from '@/types/database'

type AdjustmentMovementType = Extract<StockMovementType, 'stock_in' | 'stock_out' | 'adjustment'>

const MOVEMENT_LABELS: Record<AdjustmentMovementType, string> = {
  stock_in: 'Stock In (Ongeza)',
  stock_out: 'Stock Out (Ondoa)',
  adjustment: 'Marekebisho (Weka idadi mahususi)',
}

export function StockAdjustmentDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data: products = [] } = useProducts()
  const recordMovement = useRecordStockMovement()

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
    <Dialog open={open} onClose={resetAndClose} title="Sasisha Stock" description="Stock In, Stock Out, au Marekebisho">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label>Bidhaa *</Label>
          <Select value={productId} onChange={(e) => setProductId(e.target.value)} required>
            <option value="">Chagua bidhaa</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku}) — Stock ya sasa: {p.current_stock}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label>Aina ya Uhamisho *</Label>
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
            {movementType === 'adjustment' ? 'Idadi Mpya ya Stock *' : 'Idadi *'}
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
              Stock ya sasa: {selectedProduct.current_stock} → Itakuwa: {amount || '—'}
            </p>
          )}
        </div>

        <div>
          <Label>Sababu (hiari)</Label>
          <Textarea
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="mfano: Manunuzi mapya, bidhaa zilizoharibika, hesabu ya mwaka..."
          />
        </div>

        <div>
          <Label>Kumbukumbu/Reference (hiari)</Label>
          <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Namba ya invoice/PO" />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button type="button" variant="ghost" onClick={resetAndClose}>
            Ghairi
          </Button>
          <Button type="submit" disabled={recordMovement.isPending}>
            {recordMovement.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Hifadhi
          </Button>
        </div>
      </form>
    </Dialog>
  )
}