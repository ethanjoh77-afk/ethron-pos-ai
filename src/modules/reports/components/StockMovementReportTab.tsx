import { useState } from 'react'
import { Download, FileSpreadsheet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useStockMovementReport } from '../hooks/useReports'
import { DateRangeFilter, getPresetRange } from './DateRangeFilter'
import { exportToPdf, exportToExcel, exportToCsv } from '../utils/exportUtils'
import type { DateRange } from '../api/reportsService'
import type { StockMovementType } from '@/types/database'

const MOVEMENT_LABELS: Record<StockMovementType, string> = {
  opening: 'Ufunguzi',
  stock_in: 'Ununuzi/Ongezeko',
  stock_out: 'Upungufu',
  adjustment: 'Marekebisho',
  sale: 'Mauzo',
  return: 'Marejesho',
  transfer: 'Uhamisho',
}

const MOVEMENT_BADGE: Record<StockMovementType, 'success' | 'danger' | 'warning' | 'default' | 'muted'> = {
  opening: 'muted',
  stock_in: 'success',
  stock_out: 'danger',
  adjustment: 'warning',
  sale: 'default',
  return: 'success',
  transfer: 'muted',
}

const COLUMNS = [
  { header: 'Tarehe', key: 'createdAt' },
  { header: 'Bidhaa', key: 'productName' },
  { header: 'SKU', key: 'sku' },
  { header: 'Aina', key: 'movementType' },
  { header: 'Kiasi', key: 'quantity' },
  { header: 'Stock Kabla', key: 'stockBefore' },
  { header: 'Stock Baada', key: 'stockAfter' },
  { header: 'Rejeleo', key: 'reference' },
]

export function StockMovementReportTab() {
  const business = useAuthStore((s) => s.business)
  const [range, setRange] = useState<DateRange>(() => getPresetRange('month'))
  const [movementType, setMovementType] = useState<StockMovementType | 'all'>('all')
  const { data, isLoading } = useStockMovementReport(range, movementType === 'all' ? undefined : movementType)

  const rows = data ?? []

  function buildExportRows() {
    return rows.map((r) => ({
      createdAt: formatDateTime(r.createdAt),
      productName: r.productName,
      sku: r.sku,
      movementType: MOVEMENT_LABELS[r.movementType],
      quantity: r.quantity,
      stockBefore: r.stockBefore,
      stockAfter: r.stockAfter,
      reference: r.reference ?? '',
    }))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 justify-between">
        <DateRangeFilter range={range} onChange={setRange} />
        <div className="w-48">
          <Select value={movementType} onChange={(e) => setMovementType(e.target.value as StockMovementType | 'all')}>
            <option value="all">Aina Zote</option>
            {(Object.keys(MOVEMENT_LABELS) as StockMovementType[]).map((type) => (
              <option key={type} value={type}>{MOVEMENT_LABELS[type]}</option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToPdf('Mzunguko wa Stock', business?.name ?? '', COLUMNS, buildExportRows(), 'ripoti-stock')}>
          <Download className="h-3.5 w-3.5" />
          PDF
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToExcel('Stock', COLUMNS, buildExportRows(), 'ripoti-stock')}>
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Excel
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToCsv(COLUMNS, buildExportRows(), 'ripoti-stock')}>
          CSV
        </Button>
      </div>

      <div className="glass-card overflow-x-auto">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground text-center">Inapakia...</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground text-center">Hakuna mzunguko wa stock kwenye kipindi hiki</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="p-3">Tarehe</th>
                <th className="p-3">Bidhaa</th>
                <th className="p-3">Aina</th>
                <th className="p-3 text-right">Kiasi</th>
                <th className="p-3 text-right">Kabla → Baada</th>
                <th className="p-3">Rejeleo</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-border/50">
                  <td className="p-3 whitespace-nowrap">{formatDateTime(r.createdAt)}</td>
                  <td className="p-3">
                    <p className="font-medium">{r.productName}</p>
                    <p className="text-xs text-muted-foreground font-mono">{r.sku}</p>
                  </td>
                  <td className="p-3">
                    <Badge variant={MOVEMENT_BADGE[r.movementType]}>{MOVEMENT_LABELS[r.movementType]}</Badge>
                  </td>
                  <td className={`p-3 text-right font-medium ${r.quantity < 0 ? 'text-danger' : 'text-success'}`}>
                    {r.quantity > 0 ? '+' : ''}{r.quantity}
                  </td>
                  <td className="p-3 text-right text-xs text-muted-foreground">{r.stockBefore} → {r.stockAfter}</td>
                  <td className="p-3 text-xs text-muted-foreground">{r.reference ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}