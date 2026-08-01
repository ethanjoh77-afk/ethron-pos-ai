import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface KpiCardProps {
  icon: LucideIcon
  label: string
  value: string
  tone?: 'primary' | 'success' | 'warning' | 'danger'
  hint?: string
}

const toneClasses: Record<NonNullable<KpiCardProps['tone']>, string> = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
}

export function KpiCard({ icon: Icon, label, value, tone = 'primary', hint }: KpiCardProps) {
  return (
    <div className="glass-card p-4 flex items-start gap-3">
      <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center shrink-0', toneClasses[tone])}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-semibold truncate">{value}</p>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
    </div>
  )
}