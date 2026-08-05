import { useState } from 'react'
import { useTranslation } from 'react-i18next'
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

const MOVEMENT_KEYS: Record<StockMovementType, string> = {
  opening: 'opening',
  stock_in: 'stock_in',
  stock_out: 'stock_out',
  adjustment: 'adjustment',
  sale: 'sale',
  return: 'return',
  transfer: 'transfer',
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

export function StockMovementReportTab() {
  const { t } = useTranslation()
  const business = useAuthStore((s) => s.business)
  const [range, setRange] = useState<DateRange>(() => getPresetRange('month'))
  const [movementType, setMovementType] = useState<StockMovementType | 'all'>('all')
  const { data, isLoading } = useStockMovementReport(range, movementType === 'all' ? undefined : movementType)

  const COLUMNS = [
    { header: t('reports.stock.columns.date'), key: 'createdAt' },
    { header: t('reports.stock.columns.product'), key: 'productName' },
    { header: t('reports.stock.columns.sku'), key: 'sku' },
    { header: t('reports.stock.columns.type'), key: 'movementType' },
    { header: t('reports.stock.columns.quantity'), key: 'quantity' },
    { header: t('reports.stock.stockBefore'), key: 'stockBefore' },
    { header: t('reports.stock.stockAfter'), key: 'stockAfter' },
    { header: t('reports.stock.columns.reference'), key: 'reference' },
  ]

  const rows = data ?? []

  function buildExportRows() {
    return rows.map((r) => ({
      createdAt: formatDateTime(r.createdAt),
      productName: r.productName,
      sku: r.sku,
      movementType: t(`reports.stock.movementTypes.${MOVEMENT_KEYS[r.movementType]}`),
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
            <option value="all">{t('reports.stock.allTypes')}</option>
            {(Object.keys(MOVEMENT_KEYS) as StockMovementType[]).map((type) => (
              <option key={type} value={type}>{t(`reports.stock.movementTypes.${MOVEMENT_KEYS[type]}`)}</option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToPdf(t('reports.stock.exportTitle'), business?.name ?? '', COLUMNS, buildExportRows(), t('reports.stock.exportFilePrefix'))}>
          <Download className="h-3.5 w-3.5" />
          {t('reports.export.pdf')}
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToExcel(t('reports.tabs.stock'), COLUMNS, buildExportRows(), t('reports.stock.exportFilePrefix'))}>
          <FileSpreadsheet className="h-3.5 w-3.5" />
          {t('reports.export.excel')}
        </Button>
        <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={() => exportToCsv(COLUMNS, buildExportRows(), t('reports.stock.exportFilePrefix'))}>
          {t('reports.export.csv')}
        </Button>
      </div>

      <div className="glass-card overflow-x-auto">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground text-center">{t('reports.loading')}</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground text-center">{t('reports.stock.noMovements')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="p-3">{t('reports.stock.columns.date')}</th>
                <th className="p-3">{t('reports.stock.columns.product')}</th>
                <th className="p-3">{t('reports.stock.columns.type')}</th>
                <th className="p-3 text-right">{t('reports.stock.columns.quantity')}</th>
                <th className="p-3 text-right">{t('reports.stock.columns.beforeAfter')}</th>
                <th className="p-3">{t('reports.stock.columns.reference')}</th>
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
                    <Badge variant={MOVEMENT_BADGE[r.movementType]}>{t(`reports.stock.movementTypes.${MOVEMENT_KEYS[r.movementType]}`)}</Badge>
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