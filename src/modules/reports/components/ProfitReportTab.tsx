import { useState } from 'react'
import { Download, FileSpreadsheet, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useProfitReport } from '../hooks/useReports'
import { DateRangeFilter, getPresetRange } from './DateRangeFilter'
import { exportToPdf, exportToExcel, exportToCsv } from '../utils/exportUtils'
import type { DateRange, ReportGroupBy } from '../api/reportsService'

const COLUMNS = [
  { header: 'Kipindi', key: 'periodLabel' },
  { header: 'Mapato', key: 'revenue' },
  { header: 'Gharama', key: 'cost' },
  { header: 'Faida', key: 'profit' },
  { header: 'Faida %', key: 'marginPct' },
]

export function ProfitReportTab() {
  const business = useAuthStore((s) => s.business)
  const [range, setRange] = useState<DateRange>(() => getPresetRange('month'))
  const [groupBy, setGroupBy] = useState<ReportGroupBy>('day')
  const { data, isLoading } = useProfitReport(range, groupBy)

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
        <p>
          Gharama inakokotolewa kwa bei ya SASA ya ununuzi ya kila bidhaa, si bei halisi iliyokuwepo siku
          ya mauzo. Ukibadilisha bei ya ununuzi, ripoti za nyuma zitabadilika pia zinapoangaliwa upya.
        </p>
      </div>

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
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToPdf('Ripoti ya Faida', business?.name ?? '', COLUMNS, buildExportRows(), 'ripoti-faida')}>
          <Download className="h-3.5 w-3.5" />
          PDF
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToExcel('Faida', COLUMNS, buildExportRows(), 'ripoti-faida')}>
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Excel
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToCsv(COLUMNS, buildExportRows(), 'ripoti-faida')}>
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
                <th className="p-3 text-right">Mapato</th>
                <th className="p-3 text-right">Gharama</th>
                <th className="p-3 text-right">Faida</th>
                <th className="p-3 text-right">Faida %</th>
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
                <td className="p-3">Jumla</td>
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