import { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Boxes,
  Truck,
  Users2,
  Users,
  BarChart3,
  Receipt,
  Undo2,
  ScanBarcode,
  Sparkles,
  Settings,
  Moon,
  Sun,
  Menu,
  X,
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types/database'

interface NavItem {
  to: string
  labelKey: string
  icon: typeof LayoutDashboard
  badge?: 'comingSoon'
  roles?: UserRole[]
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/pos', labelKey: 'nav.pos', icon: ShoppingCart },
  { to: '/products', labelKey: 'nav.products', icon: Package },
  { to: '/inventory', labelKey: 'nav.inventory', icon: Boxes },
  { to: '/purchases', labelKey: 'nav.purchases', icon: Truck, roles: ['owner', 'admin', 'manager', 'store_keeper'] },
  { to: '/suppliers', labelKey: 'nav.suppliers', icon: Users2, roles: ['owner', 'admin', 'manager', 'store_keeper'] },
  { to: '/customers', labelKey: 'nav.customers', icon: Users },
  { to: '/reports', labelKey: 'nav.reports', icon: BarChart3, roles: ['owner', 'admin', 'manager'] },
  { to: '/expenses', labelKey: 'nav.expenses', icon: Receipt, roles: ['owner', 'admin', 'manager'] },
  { to: '/returns', labelKey: 'nav.returns', icon: Undo2 },
  { to: '/barcode', labelKey: 'nav.barcodeCenter', icon: ScanBarcode },
  { to: '/ai-assistant', labelKey: 'nav.aiAssistant', icon: Sparkles, badge: 'comingSoon' },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings, roles: ['owner', 'admin'] },
]

function useDarkMode() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'))

  function toggle() {
    document.documentElement.classList.toggle('dark')
    setIsDark(document.documentElement.classList.contains('dark'))
  }

  return { isDark, toggle }
}

export default function AppShell() {
  const { t } = useTranslation()
  const profile = useAuthStore((s) => s.profile)
  const business = useAuthStore((s) => s.business)
  const signOut = useAuthStore((s) => s.signOut)
  const { isDark, toggle } = useDarkMode()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || (profile?.role && item.roles.includes(profile.role))
  )

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-card/60 backdrop-blur-xl">
        <SidebarContent items={visibleItems} />
      </aside>

      {/* Sidebar (mobile drawer) */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileNavOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-card flex flex-col">
            <div className="flex justify-end p-3">
              <button onClick={() => setMobileNavOpen(false)} className="p-1.5 rounded-lg hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent items={visibleItems} onNavigate={() => setMobileNavOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 border-b border-border bg-card/40 backdrop-blur-xl flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-muted"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-medium leading-none">{business?.name ?? 'ETHRON POS'}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {profile?.full_name} · {profile?.role && t(`roles.${profile.role}`)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              className="p-2 rounded-lg hover:bg-muted transition"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => signOut()}
              className="text-xs font-medium px-3 py-1.5 rounded-lg border border-border hover:bg-muted transition"
            >
              {t('common.signOut')}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function SidebarContent({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const { t } = useTranslation()

  return (
    <>
      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-border">
        <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
          E
        </div>
        <span className="font-semibold tracking-tight">ETHRON POS</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                  : 'text-foreground/70 hover:bg-muted hover:text-foreground'
              )
            }
          >
            <span className="flex items-center gap-2.5">
              <item.icon className="h-4 w-4 shrink-0" />
              {t(item.labelKey)}
            </span>
            {item.badge === 'comingSoon' && (
              <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded-full bg-accent/15 text-accent">
                {t('common.comingSoon')}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
