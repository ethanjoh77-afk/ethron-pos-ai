import { useMemo, useState } from 'react'
import { Plus, Search, Truck, Eye, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { usePurchaseBatches } from './hooks/usePurchases'
import { PurchaseFormDialog } from './components/PurchaseFormDialog'
import { PurchaseDetailDialog } from './components/PurchaseDetailDialog'
import type { PurchaseBatchRow } from './api/purchasesService'

export default function PurchasesPage() {
  const { data: batches = [], isLoading } = usePurchaseBatches()

  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [viewingBatch, setViewingBatch] = useState<PurchaseBatchRow | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return batches.filter((b) => !q || b.reference.toLowerCase().includes(q) || b.supplierNames.some((n) => n.toLowerCase().includes(q)))
  }, [batches, search])

  const totalSpend = filtered.reduce((sum, b) => sum + b.totalCost, 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold">Manunuzi</h1>
          <p className="text-sm text-muted-foreground">{batches.length} manunuzi yamerekodiwa</p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4" />
          Rekodi Manunuzi
        </Button>
      </div>

      <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 rounded-xl p-3">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <p>
          Orodha hii inatengenezwa kutoka kwenye stock ledger (movement_type = stock_in), si jedwali maalum la
          "purchases". Gharama zinazoonyeshwa zinatumia bei ya SASA ya ununuzi ya bidhaa, si bei ya wakati huo — sawa
          na Ripoti ya Faida.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tafuta kwa reference au msambazaji..." className="pl-10" />
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">Inapakia...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center px-6">
            <Truck className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">Bado hakuna manunuzi</p>
            <p className="text-xs text-muted-foreground mt-1">Bonyeza "Rekodi Manunuzi" kuongeza stock ya bidhaa kutoka kwa msambazaji.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">Tarehe</th>
                  <th className="px-4 py-3 font-medium">Msambazaji</th>
                  <th className="px-4 py-3 font-medium text-right">Bidhaa</th>
                  <th className="px-4 py-3 font-medium text-right">Vipande</th>
                  <th className="px-4 py-3 font-medium text-right">Gharama (kadirio)</th>
                  <th className="px-4 py-3 font-medium text-right">Vitendo</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.reference} className="border-b border-border last:border-0 hover:bg-muted/40">
                    <td className="px-4 py-3 font-mono text-xs">{b.reference}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(b.createdAt)}</td>
                    <td className="px-4 py-3">{b.supplierNames.join(', ') || '—'}</td>
                    <td className="px-4 py-3 text-right">{b.itemCount}</td>
                    <td className="px-4 py-3 text-right">{b.totalQuantity}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(b.totalCost)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <Button variant="ghost" size="icon" onClick={() => setViewingBatch(b)} aria-label="Angalia">
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-semibold">
                  <td className="px-4 py-3" colSpan={5}>Jumla</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(totalSpend)}</td>
                  <td className="px-4 py-3" />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <PurchaseFormDialog open={formOpen} onClose={() => setFormOpen(false)} />
      <PurchaseDetailDialog batch={viewingBatch} onClose={() => setViewingBatch(null)} />
    </div>
  )
}
