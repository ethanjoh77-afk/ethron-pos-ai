import { Link } from 'react-router-dom'
import {
  Wallet,
  TrendingUp,
  Receipt,
  CalendarDays,
  Package,
  Layers,
  AlertTriangle,
  PackageX,
  ShoppingCart,
  PackagePlus,
  Boxes,
  Trophy,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { useDashboardSummary } from './hooks/useDashboardSummary'
import { KpiCard } from './components/KpiCard'
import { WeeklySalesChart } from './components/WeeklySalesChart'

const PAYMENT_LABELS: Record<string, string> = {
  cash: 'Fedha Taslimu',
  card: 'Kadi',
  mobile_money: 'Mobile Money',
  bank: 'Benki',
  mixed: 'Mchanganyiko',
}

export default function DashboardPage() {
  const { data, isLoading } = useDashboardSummary()

  if (isLoading || !data) {
    return <div className="py-16 text-center text-sm text-muted-foreground">Inapakia dashibodi...</div>
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Dashibodi</h1>
        <p className="text-sm text-muted-foreground">Muhtasari wa biashara yako</p>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard icon={Wallet} label="Mauzo ya Leo" value={formatCurrency(data.todaySales)} tone="primary" />
        <KpiCard icon={TrendingUp} label="Faida ya Leo" value={formatCurrency(data.todayProfit)} tone="success" />
        <KpiCard icon={Receipt} label="Miamala ya Leo" value={String(data.todayTransactions)} tone="warning" />
        <KpiCard icon={CalendarDays} label="Mapato ya Mwezi" value={formatCurrency(data.monthRevenue)} tone="primary" />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard icon={Package} label="Jumla ya Bidhaa" value={String(data.totalProducts)} tone="primary" />
        <KpiCard icon={Layers} label="Kategoria" value={String(data.totalCategories)} tone="primary" />
        <KpiCard icon={Boxes} label="Thamani ya Stock" value={formatCurrency(data.stockValue)} tone="success" />
        <KpiCard
          icon={AlertTriangle}
          label="Stock Kupungua / Imeisha"
          value={`${data.lowStockCount} / ${data.outOfStockCount}`}
          tone={data.outOfStockCount > 0 ? 'danger' : data.lowStockCount > 0 ? 'warning' : 'success'}
        />
      </div>

      {/* Quick actions */}
      <div className="glass-card p-4 flex flex-wrap gap-2">
        <Link to="/pos">
          <Button size="sm">
            <ShoppingCart className="h-3.5 w-3.5" />
            Anza Mauzo
          </Button>
        </Link>
        <Link to="/products">
          <Button size="sm" variant="outline">
            <PackagePlus className="h-3.5 w-3.5" />
            Ongeza Bidhaa
          </Button>
        </Link>
        <Link to="/inventory">
          <Button size="sm" variant="outline">
            <Boxes className="h-3.5 w-3.5" />
            Sasisha Stock
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <WeeklySalesChart data={data.weeklySales} />

        {/* Low stock alerts */}
        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning" />
            Tahadhari ya Stock
          </h3>
          {data.lowStockProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              Bidhaa zote zina stock ya kutosha
            </p>
          ) : (
            <div className="space-y-2">
              {data.lowStockProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{p.sku}</p>
                  </div>
                  <Badge variant={p.currentStock <= 0 ? 'danger' : 'warning'}>
                    {p.currentStock <= 0 ? (
                      <>
                        <PackageX className="h-3 w-3" />
                        Imeisha
                      </>
                    ) : (
                      `${p.currentStock} / min ${p.minStock}`
                    )}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top selling products */}
        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-warning" />
            Bidhaa Zinazouzwa Zaidi
          </h3>
          {data.topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Bado hakuna mauzo</p>
          ) : (
            <div className="space-y-2">
              {data.topProducts.map((p, i) => (
                <div key={p.productId ?? p.sku} className="flex items-center gap-3 text-sm">
                  <span className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold shrink-0">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.quantitySold} vipande viliuzwa</p>
                  </div>
                  <span className="font-medium shrink-0">{formatCurrency(p.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent sales */}
        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold mb-3">Mauzo ya Hivi Karibuni</h3>
          {data.recentSales.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Bado hakuna mauzo</p>
          ) : (
            <div className="space-y-2">
              {data.recentSales.map((s) => (
                <div key={s.id} className="flex items-center justify-between text-sm">
                  <div className="min-w-0">
                    <p className="font-medium">{s.invoiceNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(s.createdAt)}
                      {s.customerName && ` · ${s.customerName}`}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-medium">{formatCurrency(s.totalAmount)}</p>
                    <p className="text-xs text-muted-foreground">
                      {PAYMENT_LABELS[s.paymentMethod] ?? s.paymentMethod}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}