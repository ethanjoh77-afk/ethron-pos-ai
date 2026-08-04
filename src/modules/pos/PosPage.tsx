import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PauseCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useHeldSales } from './hooks/usePos'
import { ProductSearchGrid } from './components/ProductSearchGrid'
import { CartPanel } from './components/CartPanel'
import { HeldSalesDialog } from './components/HeldSalesDialog'

export default function PosPage() {
  const { t } = useTranslation()
  const { data: heldSales = [] } = useHeldSales()
  const [heldDialogOpen, setHeldDialogOpen] = useState(false)

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-lg font-semibold">{t('pos.pageTitle')}</h1>
          <p className="text-sm text-muted-foreground">{t('pos.pageSubtitle')}</p>
        </div>
        <Button variant="outline" onClick={() => setHeldDialogOpen(true)}>
          <PauseCircle className="h-4 w-4" />
          {t('pos.heldCount', { count: heldSales.length })}
        </Button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4 min-h-0">
        <div className="glass-card p-4 min-h-0 flex flex-col overflow-hidden">
          <ProductSearchGrid />
        </div>
        <div className="min-h-0">
          <CartPanel />
        </div>
      </div>

      <HeldSalesDialog open={heldDialogOpen} onClose={() => setHeldDialogOpen(false)} />
    </div>
  )
}