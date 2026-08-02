import { useState } from 'react'
import { Plus, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { useReturnsList } from './hooks/useReturns'
import { ReturnFormDialog } from './components/ReturnFormDialog'
import { RETURN_REASON_LABELS } from './constants'

export default function ReturnsPage() {
  const { data: returns = [], isLoading } = useReturnsList()
  const [formOpen, setFormOpen] = useState(false)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold">Marejesho</h1>
          <p className="text-sm text-muted-foreground">{returns.length} marejesho yamesajiliwa</p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4" />
          Marejesho Mapya
        </Button>
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">Inapakia...</div>
        ) : returns.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center px-6">
            <Undo2 className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">Bado hakuna marejesho</p>
            <p className="text-xs text-muted-foreground mt-1">
              Marejesho ya mauzo yaliyokamilika yataonekana hapa.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Namba ya Marejesho</th>
                  <th className="px-4 py-3 font-medium">Invoice</th>
                  <th className="px-4 py-3 font-medium">Sababu</th>
                  <th className="px-4 py-3 font-medium">Bidhaa</th>
                  <th className="px-4 py-3 font-medium text-right">Kiasi Kilichorudishwa</th>
                  <th className="px-4 py-3 font-medium">Tarehe</th>
                </tr>
              </thead>
              <tbody>
                {returns.map((r) => (
                  <tr key={r.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                    <td className="px-4 py-3 font-mono text-xs">{r.return_number}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {r.sale?.invoice_number ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="muted">{RETURN_REASON_LABELS[r.reason] ?? r.reason}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {r.items.length} bidhaa
                    </td>
                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(r.refund_amount)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {formatDateTime(r.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ReturnFormDialog open={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  )
}