import { useState } from 'react'
import { BarChart3, TrendingUp, Trophy, Boxes } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SalesReportTab } from './components/SalesReportTab'
import { ProfitReportTab } from './components/ProfitReportTab'
import { TopProductsReportTab } from './components/TopProductsReportTab'
import { StockMovementReportTab } from './components/StockMovementReportTab'

type ReportTab = 'sales' | 'profit' | 'products' | 'stock'

const TABS: { id: ReportTab; label: string; icon: typeof BarChart3 }[] = [
  { id: 'sales', label: 'Mauzo', icon: BarChart3 },
  { id: 'profit', label: 'Faida', icon: TrendingUp },
  { id: 'products', label: 'Bidhaa', icon: Trophy },
  { id: 'stock', label: 'Mzunguko wa Stock', icon: Boxes },
]

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('sales')

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Ripoti</h1>
        <p className="text-sm text-muted-foreground">Ripoti za kina za mauzo, faida, bidhaa na stock</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border pb-2">
        {TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg transition',
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {activeTab === 'sales' && <SalesReportTab />}
      {activeTab === 'profit' && <ProfitReportTab />}
      {activeTab === 'products' && <TopProductsReportTab />}
      {activeTab === 'stock' && <StockMovementReportTab />}
    </div>
  )
}