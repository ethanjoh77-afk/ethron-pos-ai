import { useState } from 'react'
import { Download, FileSpreadsheet, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useProductPerformanceReport } from '../hooks/useReports'
import { DateRangeFilter, getPresetRange } from './DateRangeFilter'
import { exportToPdf, exportToExcel, exportToCsv } from '../utils/exportUtils'
import type { DateRange } from '../api/reportsService'

const COLUMNS = [
  { header: 'Nafasi', key: 'rank' },
  { header: 'Bidhaa', key: 'name' },
  { header: 'SKU', key: 'sku' },
  { header: 'Kiasi Kilichouzwa', key: 'quantitySold' },
  { header: 'Mapato', key: 'revenue' },
  { header: 'Faida', key: 'profit' },
]

export function TopProductsReportTab() {
  const business = useAuthStore((s) => s.business)
  const [range, setRange] = useState<DateRange>(() => getPresetRange('month'))
  const [sortDirection, setSortDirection] = useState<'top' | 'bottom'>('top')
  const { data, isLoading } = useProductPerformanceReport(range)

  const allRows = data ?? []
  const rows = sortDirection === 'top' ? allRows.slice(0, 20) : [...allRows].reverse().slice(0, 20)

  function buildExportRows() {
    return rows.map((r, i) => ({
      rank: i + 1,
      name: r.name,
      sku: r.sku,
      quantitySold: r.quantitySold,
      revenue: formatCurrency(r.revenue),
      profit: formatCurrency(r.profit),
    }))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 justify-between">
        <DateRangeFilter range={range} onChange={setRange} />
        <div className="flex gap-2">
          <Button size="sm" variant={sortDirection === 'top' ? 'primary' : 'outline'} onClick={() => setSortDirection('top')}>
            Bora Zaidi
          </Button>
          <Button size="sm" variant={sortDirection === 'bottom' ? 'primary' : 'outline'} onClick={() => setSortDirection('bottom')}>
            Mbaya Zaidi
          </Button>
        </div>
      </div>

      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToPdf('Ripoti ya Bidhaa', business?.name ?? '', COLUMNS, buildExportRows(), 'ripoti-bidhaa')}>
          <Download className="h-3.5 w-3.5" />
          PDF
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToExcel('Bidhaa', COLUMNS, buildExportRows(), 'ripoti-bidhaa')}>
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Excel
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToCsv(COLUMNS, buildExportRows(), 'ripoti-bidhaa')}>
          CSV
        </Button>
      </div>

      <div className="glass-card p-4">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground text-center">Inapakia...</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground text-center">Hakuna mauzo kwenye kipindi hiki</p>
        ) : (
          <div className="space-y-2">
            {rows.map((p, i) => (
              <div key={p.productId ?? p.sku} className="flex items-center gap-3 text-sm py-1.5 border-b border-border/50 last:border-0">
                <span className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold shrink-0">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate flex items-center gap-1">
                    {i === 0 && sortDirection === 'top' && <Trophy className="h-3.5 w-3.5 text-warning" />}
                    {p.name}
                  </p>
                  <p className="text-xs text-muted-foreground font-mono">{p.sku} · {p.quantitySold} vipande</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-medium">{formatCurrency(p.revenue)}</p>
                  <p className="text-xs text-success">{formatCurrency(p.profit)} faida</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}