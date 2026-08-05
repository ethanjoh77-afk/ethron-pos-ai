import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, FileSpreadsheet, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useProfitReport } from '../hooks/useReports'
import { DateRangeFilter, getPresetRange } from './DateRangeFilter'
import { exportToPdf, exportToExcel, exportToCsv } from '../utils/exportUtils'
import type { DateRange, ReportGroupBy } from '../api/reportsService'

export function ProfitReportTab() {
  const { t } = useTranslation()
  const business = useAuthStore((s) => s.business)
  const [range, setRange] = useState<DateRange>(() => getPresetRange('month'))
  const [groupBy, setGroupBy] = useState<ReportGroupBy>('day')
  const { data, isLoading } = useProfitReport(range, groupBy)

  const COLUMNS = [
    { header: t('reports.profit.columns.period'), key: 'periodLabel' },
    { header: t('reports.profit.columns.revenue'), key: 'revenue' },
    { header: t('reports.profit.columns.cost'), key: 'cost' },
    { header: t('reports.profit.columns.profit'), key: 'profit' },
    { header: t('reports.profit.columns.marginPct'), key: 'marginPct' },
  ]

  const rows = data ?? []
  const totals = rows.reduce(
    (acc, r) => ({ revenue: acc.revenue + r.revenue, cost: acc.cost + r.cost, profit: acc.profit + r.profit }),
    { revenue: 0, cost: 0, profit: 0 }
  )
  const totalMargin = totals.revenue > 0 ? (totals.profit / totals.revenue) * 100 : 0

  function buildExportRows() {
    return rows.map((r) => ({
      periodLabel: r.periodLabel,
      revenue: formatCurrency(r.revenue),
      cost: formatCurrency(r.cost),
      profit: formatCurrency(r.profit),
      marginPct: `${r.marginPct.toFixed(1)}%`,
    }))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 rounded-xl p-3">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <p>{t('reports.profit.infoBanner')}</p>
      </div>

      <div className="flex flex-wrap items-end gap-3 justify-between">
        <DateRangeFilter range={range} onChange={setRange} />
        <div className="w-36">
          <Select value={groupBy} onChange={(e) => setGroupBy(e.target.value as ReportGroupBy)}>
            <option value="day">{t('reports.groupBy.day')}</option>
            <option value="week">{t('reports.groupBy.week')}</option>
            <option value="month">{t('reports.groupBy.month')}</option>
          </Select>
        </div>
      </div>

      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToPdf(t('reports.profit.exportTitle'), business?.name ?? '', COLUMNS, buildExportRows(), t('reports.profit.exportFilePrefix'))}>
          <Download className="h-3.5 w-3.5" />
          {t('reports.export.pdf')}
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToExcel(t('reports.tabs.profit'), COLUMNS, buildExportRows(), t('reports.profit.exportFilePrefix'))}>
          <FileSpreadsheet className="h-3.5 w-3.5" />
          {t('reports.export.excel')}
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToCsv(COLUMNS, buildExportRows(), t('reports.profit.exportFilePrefix'))}>
          {t('reports.export.csv')}
        </Button>
      </div>

      <div className="glass-card overflow-x-auto">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground text-center">{t('reports.loading')}</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground text-center">{t('reports.profit.noSales')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="p-3">{t('reports.profit.columns.period')}</th>
                <th className="p-3 text-right">{t('reports.profit.columns.revenue')}</th>
                <th className="p-3 text-right">{t('reports.profit.columns.cost')}</th>
                <th className="p-3 text-right">{t('reports.profit.columns.profit')}</th>
                <th className="p-3 text-right">{t('reports.profit.columns.marginPct')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.periodKey} className="border-b border-border/50">
                  <td className="p-3">{r.periodLabel}</td>
                  <td className="p-3 text-right">{formatCurrency(r.revenue)}</td>
                  <td className="p-3 text-right">{formatCurrency(r.cost)}</td>
                  <td className="p-3 text-right font-medium text-success">{formatCurrency(r.profit)}</td>
                  <td className="p-3 text-right">{r.marginPct.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <td className="p-3">{t('reports.profit.total')}</td>
                <td className="p-3 text-right">{formatCurrency(totals.revenue)}</td>
                <td className="p-3 text-right">{formatCurrency(totals.cost)}</td>
                <td className="p-3 text-right text-success">{formatCurrency(totals.profit)}</td>
                <td className="p-3 text-right">{totalMargin.toFixed(1)}%</td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  )
}