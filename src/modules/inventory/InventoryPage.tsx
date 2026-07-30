import { useState } from 'react'
import { Plus, PackageSearch, ArrowUpCircle, ArrowDownCircle, SlidersHorizontal, PlayCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/utils'
import { useStockMovements } from './hooks/useInventory'
import { StockAdjustmentDialog } from './components/StockAdjustmentDialog'
import type { StockMovementType } from '@/types/database'

const MOVEMENT_META: Record<StockMovementType, { label: string; icon: typeof ArrowUpCircle; variant: 'success' | 'danger' | 'warning' | 'muted' | 'default' }> = {
  opening: { label: 'Stock ya Ufunguzi', icon: PlayCircle, variant: 'muted' },
  stock_in: { label: 'Stock In', icon: ArrowUpCircle, variant: 'success' },
  stock_out: { label: 'Stock Out', icon: ArrowDownCircle, variant: 'danger' },
  adjustment: { label: 'Marekebisho', icon: SlidersHorizontal, variant: 'warning' },
  sale: { label: 'Mauzo', icon: ArrowDownCircle, variant: 'default' },
  return: { label: 'Marejesho', icon: ArrowUpCircle, variant: 'default' },
  transfer: { label: 'Uhamisho', icon: SlidersHorizontal, variant: 'muted' },
}

export default function InventoryPage() {
  const { data: movements = [], isLoading } = useStockMovements()
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold">Hifadhi ya Bidhaa</h1>
          <p className="text-sm text-muted-foreground">Historia ya stock in/out na marekebisho</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4" />
          Sasisha Stock
        </Button>
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">Inapakia...</div>
        ) : movements.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center px-6">
            <PackageSearch className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">Bado hakuna historia ya stock</p>
            <p className="text-xs text-muted-foreground mt-1">
              Historia itaonekana hapa mara bidhaa zitakapoongezwa au stock kusasishwa.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Tarehe</th>
                  <th className="px-4 py-3 font-medium">Bidhaa</th>
                  <th className="px-4 py-3 font-medium">Aina</th>
                  <th className="px-4 py-3 font-medium text-right">Kiasi</th>
                  <th className="px-4 py-3 font-medium text-right">Kabla → Baada</th>
                  <th className="px-4 py-3 font-medium">Sababu</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((m) => {
                  const meta = MOVEMENT_META[m.movement_type]
                  const Icon = meta.icon

                  return (
                    <tr key={m.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {formatDateTime(m.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{m.product?.name ?? '—'}</div>
                        {m.product?.sku && <div className="text-xs text-muted-foreground font-mono">{m.product.sku}</div>}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={meta.variant}>
                          <Icon className="h-3 w-3" />
                          {meta.label}
                        </Badge>
                      </td>
                      <td className={`px-4 py-3 text-right font-medium ${m.quantity < 0 ? 'text-danger' : 'text-success'}`}>
                        {m.quantity > 0 ? '+' : ''}
                        {m.quantity}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-muted-foreground">
                        {m.stock_before} → {m.stock_after}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground max-w-[220px] truncate">
                        {m.reason ?? '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <StockAdjustmentDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </div>
  )
}
