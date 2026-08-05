import { useTranslation } from 'react-i18next'
import { Package } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import { useSupplierProducts } from '../hooks/useSuppliers'
import type { Supplier } from '@/types/database'

interface SupplierProductsDialogProps {
  supplier: Supplier | null
  onClose: () => void
}

export function SupplierProductsDialog({ supplier, onClose }: SupplierProductsDialogProps) {
  const { t } = useTranslation()
  const { data: products = [], isLoading } = useSupplierProducts(supplier?.id ?? null)

  const stockValue = products.reduce((sum, p) => sum + p.current_stock * p.buying_price, 0)

  return (
    <Dialog
      open={!!supplier}
      onClose={onClose}
      title={t('suppliers.productsDialog.titlePrefix', { name: supplier?.name ?? '' })}
      description={t('suppliers.productsDialog.descriptionSummary', { count: products.length, value: formatCurrency(stockValue) })}
      size="lg"
    >
      {isLoading ? (
        <p className="py-10 text-sm text-muted-foreground text-center">{t('suppliers.productsDialog.loading')}</p>
      ) : products.length === 0 ? (
        <div className="py-10 flex flex-col items-center text-center">
          <Package className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm font-medium">{t('suppliers.productsDialog.noProducts')}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {t('suppliers.productsDialog.noProductsHint')}
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {products.map((p) => {
            const isOut = p.current_stock <= 0
            const isLow = !isOut && p.current_stock <= p.min_stock
            return (
              <div key={p.id} className="flex items-center gap-3 border border-border rounded-xl p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm truncate">{p.name}</p>
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    <span className="text-xs text-muted-foreground font-mono">{p.sku}</span>
                    {p.category && <Badge variant="muted">{p.category.name}</Badge>}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-medium text-sm">{formatCurrency(p.selling_price)}</p>
                  {isOut ? (
                    <Badge variant="danger">{t('suppliers.productsDialog.outOfStock')}</Badge>
                  ) : isLow ? (
                    <Badge variant="warning">{t('suppliers.productsDialog.remaining', { count: p.current_stock })}</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">{t('suppliers.productsDialog.available', { count: p.current_stock })}</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Dialog>
  )
}
