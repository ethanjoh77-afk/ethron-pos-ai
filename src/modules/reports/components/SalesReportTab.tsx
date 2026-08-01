import { useState } from 'react'
import { Download, FileSpreadsheet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useSalesReport } from '../hooks/useReports'
import { DateRangeFilter, getPresetRange } from './DateRangeFilter'
import { exportToPdf, exportToExcel, exportToCsv } from '../utils/exportUtils'
import type { DateRange, ReportGroupBy } from '../api/reportsService'

const COLUMNS = [
  { header: 'Kipindi', key: 'periodLabel' },
  { header: 'Miamala', key: 'transactions' },
  { header: 'Jumla Ndogo', key: 'subtotal' },
  { header: 'Punguzo', key: 'discount' },
  { header: 'Kodi', key: 'tax' },
  { header: 'Jumla', key: 'total' },
]

export function SalesReportTab() {
  const business = useAuthStore((s) => s.business)
  const [range, setRange] = useState<DateRange>(() => getPresetRange('month'))
  const [groupBy, setGroupBy] = useState<ReportGroupBy>('day')
  const { data, isLoading } = useSalesReport(range, groupBy)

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
            <option value="day">Kwa Siku</option>
            <option value="week">Kwa Wiki</option>
            <option value="month">Kwa Mwezi</option>
          </Select>
        </div>
      </div>

      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToPdf('Ripoti ya Mauzo', business?.name ?? '', COLUMNS, buildExportRows(), 'ripoti-mauzo')}>
          <Download className="h-3.5 w-3.5" />
          PDF
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToExcel('Mauzo', COLUMNS, buildExportRows(), 'ripoti-mauzo')}>
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Excel
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToCsv(COLUMNS, buildExportRows(), 'ripoti-mauzo')}>
          CSV
        </Button>
      </div>

      <div className="glass-card overflow-x-auto">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground text-center">Inapakia...</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground text-center">Hakuna mauzo kwenye kipindi hiki</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="p-3">Kipindi</th>
                <th className="p-3 text-right">Miamala</th>
                <th className="p-3 text-right">Jumla Ndogo</th>
                <th className="p-3 text-right">Punguzo</th>
                <th className="p-3 text-right">Kodi</th>
                <th className="p-3 text-right">Jumla</th>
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
                <td className="p-3">Jumla</td>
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