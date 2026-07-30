import type { LucideIcon } from 'lucide-react'

interface ModulePlaceholderProps {
  icon: LucideIcon
  title: string
  description: string
}

export default function ModulePlaceholder({ icon: Icon, title, description }: ModulePlaceholderProps) {
  return (
    <div className="glass-card flex flex-col items-center justify-center text-center py-24 px-6">
      <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
        <Icon className="h-6 w-6" />
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground mt-1.5 max-w-sm">{description}</p>
    </div>
  )
}
