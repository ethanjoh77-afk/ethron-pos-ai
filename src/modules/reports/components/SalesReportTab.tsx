import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, FileSpreadsheet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useSalesReport } from '../hooks/useReports'
import { DateRangeFilter, getPresetRange } from './DateRangeFilter'
import { exportToPdf, exportToExcel, exportToCsv } from '../utils/exportUtils'
import type { DateRange, ReportGroupBy } from '../api/reportsService'

export function SalesReportTab() {
  const { t } = useTranslation()
  const business = useAuthStore((s) => s.business)
  const [range, setRange] = useState<DateRange>(() => getPresetRange('month'))
  const [groupBy, setGroupBy] = useState<ReportGroupBy>('day')
  const { data, isLoading } = useSalesReport(range, groupBy)

  const COLUMNS = [
    { header: t('reports.sales.columns.period'), key: 'periodLabel' },
    { header: t('reports.sales.columns.transactions'), key: 'transactions' },
    { header: t('reports.sales.columns.subtotal'), key: 'subtotal' },
    { header: t('reports.sales.columns.discount'), key: 'discount' },
    { header: t('reports.sales.columns.tax'), key: 'tax' },
    { header: t('reports.sales.columns.total'), key: 'total' },
  ]

  const rows = data ?? []
  const totals = rows.reduce(
    (acc, r) => ({
      transactions: acc.transactions + r.transactions,
      subtotal: acc.subtotal + r.subtotal,
      discount: acc.discount + r.discount,
      tax: acc.tax + r.tax,
      total: acc.total + r.total,
    }),
    { transactions: 0, subtotal: 0, discount: 0, tax: 0, total: 0 }
  )

  function buildExportRows() {
    return rows.map((r) => ({
      periodLabel: r.periodLabel,
      transactions: r.transactions,
      subtotal: formatCurrency(r.subtotal),
      discount: formatCurrency(r.discount),
      tax: formatCurrency(r.tax),
      total: formatCurrency(r.total),
    }))
  }

  return (
    <div className="space-y-4">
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
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToPdf(t('reports.sales.exportTitle'), business?.name ?? '', COLUMNS, buildExportRows(), t('reports.sales.exportFilePrefix'))}>
          <Download className="h-3.5 w-3.5" />
          {t('reports.export.pdf')}
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToExcel(t('reports.tabs.sales'), COLUMNS, buildExportRows(), t('reports.sales.exportFilePrefix'))}>
          <FileSpreadsheet className="h-3.5 w-3.5" />
          {t('reports.export.excel')}
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToCsv(COLUMNS, buildExportRows(), t('reports.sales.exportFilePrefix'))}>
          {t('reports.export.csv')}
        </Button>
      </div>

      <div className="glass-card overflow-x-auto">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground text-center">{t('reports.loading')}</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground text-center">{t('reports.sales.noSales')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="p-3">{t('reports.sales.columns.period')}</th>
                <th className="p-3 text-right">{t('reports.sales.columns.transactions')}</th>
                <th className="p-3 text-right">{t('reports.sales.columns.subtotal')}</th>
                <th className="p-3 text-right">{t('reports.sales.columns.discount')}</th>
                <th className="p-3 text-right">{t('reports.sales.columns.tax')}</th>
                <th className="p-3 text-right">{t('reports.sales.columns.total')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.periodKey} className="border-b border-border/50">
                  <td className="p-3">{r.periodLabel}</td>
                  <td className="p-3 text-right">{r.transactions}</td>
                  <td className="p-3 text-right">{formatCurrency(r.subtotal)}</td>
                  <td className="p-3 text-right">{formatCurrency(r.discount)}</td>
                  <td className="p-3 text-right">{formatCurrency(r.tax)}</td>
                  <td className="p-3 text-right font-medium">{formatCurrency(r.total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <td className="p-3">{t('reports.sales.total')}</td>
                <td className="p-3 text-right">{totals.transactions}</td>
                <td className="p-3 text-right">{formatCurrency(totals.subtotal)}</td>
                <td className="p-3 text-right">{formatCurrency(totals.discount)}</td>
                <td className="p-3 text-right">{formatCurrency(totals.tax)}</td>
                <td className="p-3 text-right">{formatCurrency(totals.total)}</td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  )
}