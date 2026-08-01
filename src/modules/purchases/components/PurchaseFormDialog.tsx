import { useMemo, useState, type FormEvent } from 'react'
import { Loader2, Plus, Trash2, Info } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'
import { useProducts } from '@/modules/products/hooks/useProducts'
import { useSuppliers } from '@/modules/suppliers/hooks/useSuppliers'
import { useRecordPurchase } from '../hooks/usePurchases'

interface PurchaseLineItem {
  productId: string
  name: string
  sku: string
  quantity: number
  unitCost: number
}

interface PurchaseFormDialogProps {
  open: boolean
  onClose: () => void
}

export function PurchaseFormDialog({ open, onClose }: PurchaseFormDialogProps) {
  const { data: products = [] } = useProducts()
  const { data: suppliers = [] } = useSuppliers()
  const recordPurchase = useRecordPurchase()

  const [supplierId, setSupplierId] = useState('')
  const [reference, setReference] = useState('')
  const [note, setNote] = useState('')
  const [updateBuyingPrice, setUpdateBuyingPrice] = useState(true)
  const [items, setItems] = useState<PurchaseLineItem[]>([])

  const [stagingProductId, setStagingProductId] = useState('')
  const [stagingQuantity, setStagingQuantity] = useState('1')
  const [stagingUnitCost, setStagingUnitCost] = useState('')

  const stagingProduct = products.find((p) => p.id === stagingProductId)

  const total = useMemo(() => items.reduce((sum, i) => sum + i.quantity * i.unitCost, 0), [items])

  function resetAndClose() {
    setSupplierId('')
    setReference('')
    setNote('')
    setUpdateBuyingPrice(true)
    setItems([])
    setStagingProductId('')
    setStagingQuantity('1')
    setStagingUnitCost('')
    onClose()
  }

  function handleProductPick(id: string) {
    setStagingProductId(id)
    const product = products.find((p) => p.id === id)
    setStagingUnitCost(product ? String(product.buying_price) : '')
  }

  function addItem() {
    const qty = parseFloat(stagingQuantity)
    const cost = parseFloat(stagingUnitCost)
    if (!stagingProductId || !stagingProduct || isNaN(qty) || qty <= 0 || isNaN(cost) || cost < 0) return

    setItems((prev) => {
      const existing = prev.find((i) => i.productId === stagingProductId)
      if (existing) {
        return prev.map((i) => (i.productId === stagingProductId ? { ...i, quantity: i.quantity + qty, unitCost: cost } : i))
      }
      return [...prev, { productId: stagingProductId, name: stagingProduct.name, sku: stagingProduct.sku, quantity: qty, unitCost: cost }]
    })

    setStagingProductId('')
    setStagingQuantity('1')
    setStagingUnitCost('')
  }

  function removeItem(productId: string) {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }

  function updateItem(productId: string, field: 'quantity' | 'unitCost', value: string) {
    const numeric = parseFloat(value)
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, [field]: isNaN(numeric) ? 0 : numeric } : i)))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (items.length === 0) return

    await recordPurchase.mutateAsync({
      supplierId: supplierId || null,
      reference: reference.trim() || undefined,
      note: note.trim() || null,
      updateBuyingPrice,
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, unitCost: i.unitCost })),
    })

    resetAndClose()
  }

  return (
    <Dialog open={open} onClose={resetAndClose} title="Rekodi Manunuzi Mapya" description="Ongeza bidhaa zilizonunuliwa; stock itaongezwa moja kwa moja" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 rounded-xl p-3">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <p>
            Hakuna jedwali maalum la "purchases" kwenye database — manunuzi haya yatarekodiwa kwenye stock ledger
            (stock_movements) na kuongeza stock ya bidhaa moja kwa moja. Bei ya ununuzi utakayoingiza hapa itahifadhiwa
            tu kama utaweka alama "Sasisha bei ya ununuzi" hapa chini.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Msambazaji (hiari)</Label>
            <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              <option value="">— Hakuna —</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Nambari ya Ankara/PO (hiari)</Label>
            <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Itatengenezwa kiotomatiki ikiachwa wazi" />
          </div>
        </div>

        <div>
          <Label>Maelezo (hiari)</Label>
          <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="mfano: Manunuzi ya wiki hii..." />
        </div>

        <div className="border border-border rounded-xl p-3 space-y-3">
          <Label>Ongeza Bidhaa</Label>
          <div className="grid grid-cols-[1fr_100px_120px_auto] gap-2 items-end">
            <div>
              <Select value={stagingProductId} onChange={(e) => handleProductPick(e.target.value)}>
                <option value="">Chagua bidhaa</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                ))}
              </Select>
            </div>
            <Input type="number" min="0.01" step="0.01" value={stagingQuantity} onChange={(e) => setStagingQuantity(e.target.value)} placeholder="Idadi" />
            <Input type="number" min="0" step="0.01" value={stagingUnitCost} onChange={(e) => setStagingUnitCost(e.target.value)} placeholder="Bei/kipande" />
            <Button type="button" size="sm" onClick={addItem} disabled={!stagingProductId}>
              <Plus className="h-3.5 w-3.5" />
              Ongeza
            </Button>
          </div>

          {items.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {items.map((item) => (
                <div key={item.productId} className="grid grid-cols-[1fr_90px_110px_90px_auto] gap-2 items-center text-sm border-t border-border/50 pt-1.5">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{item.sku}</p>
                  </div>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.quantity}
                    onChange={(e) => updateItem(item.productId, 'quantity', e.target.value)}
                  />
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitCost}
                    onChange={(e) => updateItem(item.productId, 'unitCost', e.target.value)}
                  />
                  <span className="text-right font-medium">{formatCurrency(item.quantity * item.unitCost)}</span>
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(item.productId)} className="hover:text-danger">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {items.length === 0 && <p className="text-xs text-muted-foreground text-center py-2">Bado hakuna bidhaa zilizoongezwa</p>}
        </div>

        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={updateBuyingPrice} onChange={(e) => setUpdateBuyingPrice(e.target.checked)} className="h-4 w-4 rounded border-border" />
          Sasisha bei ya ununuzi ya bidhaa kiotomatiki (inapendekezwa)
        </label>

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <p className="text-sm text-muted-foreground">
            Jumla ya Manunuzi: <span className="font-semibold text-foreground">{formatCurrency(total)}</span>
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={resetAndClose}>Ghairi</Button>
            <Button type="submit" disabled={items.length === 0 || recordPurchase.isPending}>
              {recordPurchase.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Hifadhi Manunuzi
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  )
}
