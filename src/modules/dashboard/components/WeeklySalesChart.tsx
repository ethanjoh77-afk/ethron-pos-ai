import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/lib/utils'
import type { DashboardWeeklyPoint } from '../api/dashboardService'

export function WeeklySalesChart({ data }: { data: DashboardWeeklyPoint[] }) {
  const { t } = useTranslation()
  const max = Math.max(...data.map((d) => d.total), 1)

  return (
    <div className="glass-card p-4">
      <h3 className="text-sm font-semibold mb-4">{t('dashboard.weeklySales')}</h3>
      <div className="flex items-end justify-between gap-2 h-40">
        {data.map((point, i) => {
          const heightPct = Math.max((point.total / max) * 100, point.total > 0 ? 4 : 0)
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
              <div className="relative w-full flex justify-center h-full items-end">
                <div
                  className="w-full max-w-[28px] rounded-t-lg bg-primary/80 group-hover:bg-primary transition-colors"
                  style={{ height: `${heightPct}%`, minHeight: point.total > 0 ? '4px' : '0' }}
                  title={formatCurrency(point.total)}
                />
              </div>
              <span className="text-[10px] text-muted-foreground">{point.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}