import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, FileSpreadsheet, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useProductPerformanceReport } from '../hooks/useReports'
import { DateRangeFilter, getPresetRange } from './DateRangeFilter'
import { exportToPdf, exportToExcel, exportToCsv } from '../utils/exportUtils'
import type { DateRange } from '../api/reportsService'

export function TopProductsReportTab() {
  const { t } = useTranslation()
  const business = useAuthStore((s) => s.business)
  const [range, setRange] = useState<DateRange>(() => getPresetRange('month'))
  const [sortDirection, setSortDirection] = useState<'top' | 'bottom'>('top')
  const { data, isLoading } = useProductPerformanceReport(range)

  const COLUMNS = [
    { header: t('reports.products.columns.rank'), key: 'rank' },
    { header: t('reports.products.columns.product'), key: 'name' },
    { header: t('reports.products.columns.sku'), key: 'sku' },
    { header: t('reports.products.columns.quantitySold'), key: 'quantitySold' },
    { header: t('reports.products.columns.revenue'), key: 'revenue' },
    { header: t('reports.products.columns.profit'), key: 'profit' },
  ]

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
            {t('reports.products.top')}
          </Button>
          <Button size="sm" variant={sortDirection === 'bottom' ? 'primary' : 'outline'} onClick={() => setSortDirection('bottom')}>
            {t('reports.products.bottom')}
          </Button>
        </div>
      </div>

      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToPdf(t('reports.products.exportTitle'), business?.name ?? '', COLUMNS, buildExportRows(), t('reports.products.exportFilePrefix'))}>
          <Download className="h-3.5 w-3.5" />
          {t('reports.export.pdf')}
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToExcel(t('reports.tabs.products'), COLUMNS, buildExportRows(), t('reports.products.exportFilePrefix'))}>
          <FileSpreadsheet className="h-3.5 w-3.5" />
          {t('reports.export.excel')}
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToCsv(COLUMNS, buildExportRows(), t('reports.products.exportFilePrefix'))}>
          {t('reports.export.csv')}
        </Button>
      </div>

      <div className="glass-card p-4">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground text-center">{t('reports.loading')}</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground text-center">{t('reports.products.noSales')}</p>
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
                  <p className="text-xs text-muted-foreground font-mono">{p.sku} · {t('reports.products.unitsSold', { count: p.quantitySold })}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-medium">{formatCurrency(p.revenue)}</p>
                  <p className="text-xs text-success">{formatCurrency(p.profit)} {t('reports.products.profitSuffix')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}