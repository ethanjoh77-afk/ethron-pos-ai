import { useTranslation } from 'react-i18next'
import { Input, Label } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { DateRange } from '../api/reportsService'

function toISODate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function startOfWeek(d: Date) {
  const date = new Date(d)
  const dayOffset = (date.getDay() + 6) % 7 // Monday = 0
  date.setDate(date.getDate() - dayOffset)
  return date
}

export function getPresetRange(preset: 'today' | 'week' | 'month' | 'last_month'): DateRange {
  const now = new Date()
  if (preset === 'today') {
    const iso = toISODate(now)
    return { from: iso, to: iso }
  }
  if (preset === 'week') {
    return { from: toISODate(startOfWeek(now)), to: toISODate(now) }
  }
  if (preset === 'month') {
    return { from: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)), to: toISODate(now) }
  }
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)
  return { from: toISODate(lastMonthStart), to: toISODate(lastMonthEnd) }
}

interface DateRangeFilterProps {
  range: DateRange
  onChange: (range: DateRange) => void
}

export function DateRangeFilter({ range, onChange }: DateRangeFilterProps) {
  const { t } = useTranslation()
  return (
    <div className="glass-card p-4 flex flex-wrap items-end gap-3">
      <div>
        <Label>{t('reports.dateRange.from')}</Label>
        <Input type="date" value={range.from} max={range.to} onChange={(e) => onChange({ ...range, from: e.target.value })} />
      </div>
      <div>
        <Label>{t('reports.dateRange.to')}</Label>
        <Input type="date" value={range.to} min={range.from} onChange={(e) => onChange({ ...range, to: e.target.value })} />
      </div>
      <div className="flex gap-2 flex-wrap">
        <Button size="sm" variant="outline" onClick={() => onChange(getPresetRange('today'))}>{t('reports.dateRange.today')}</Button>
        <Button size="sm" variant="outline" onClick={() => onChange(getPresetRange('week'))}>{t('reports.dateRange.thisWeek')}</Button>
        <Button size="sm" variant="outline" onClick={() => onChange(getPresetRange('month'))}>{t('reports.dateRange.thisMonth')}</Button>
        <Button size="sm" variant="outline" onClick={() => onChange(getPresetRange('last_month'))}>{t('reports.dateRange.lastMonth')}</Button>
      </div>
    </div>
  )
}