import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Search, Pencil, Trash2, PackageX, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { formatCurrency } from '@/lib/utils'
import { useProducts, useCategories, useDeleteProduct } from './hooks/useProducts'
import { ProductFormDialog } from './components/ProductFormDialog'
import type { ProductWithCategory } from '@/types/database'

export default function ProductsPage() {
  const { t } = useTranslation()
  const { data: products = [], isLoading } = useProducts()
  const { data: categories = [] } = useCategories()
  const deleteProduct = useDeleteProduct()

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all')

  const [formOpen, setFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductWithCategory | null>(null)
  const [deletingProduct, setDeletingProduct] = useState<ProductWithCategory | null>(null)

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        (p.barcode ?? '').includes(search)

      const matchesCategory = !categoryFilter || p.category_id === categoryFilter

      const matchesStock =
        stockFilter === 'all' ||
        (stockFilter === 'low' && p.current_stock > 0 && p.current_stock <= p.min_stock) ||
        (stockFilter === 'out' && p.current_stock <= 0)

      return matchesSearch && matchesCategory && matchesStock
    })
  }, [products, search, categoryFilter, stockFilter])

  function openCreateForm() {
    setEditingProduct(null)
    setFormOpen(true)
  }

  function openEditForm(product: ProductWithCategory) {
    setEditingProduct(product)
    setFormOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold">{t('products.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('products.subtitle', { count: products.length })}</p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus className="h-4 w-4" />
          {t('products.addProduct')}
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('products.searchPlaceholder')}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="max-w-[200px]">
          <option value="">{t('products.allCategories')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
          className="max-w-[180px]"
        >
          <option value="all">{t('products.allStock')}</option>
          <option value="low">{t('products.lowStock')}</option>
          <option value="out">{t('products.outOfStock')}</option>
        </Select>
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">{t('products.loading')}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center px-6">
            <PackageX className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">{t('products.noProductsFound')}</p>
            <p className="text-xs text-muted-foreground mt-1">{t('products.noProductsHint')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">{t('products.table.product')}</th>
                  <th className="px-4 py-3 font-medium">{t('products.table.sku')}</th>
                  <th className="px-4 py-3 font-medium">{t('products.table.category')}</th>
                  <th className="px-4 py-3 font-medium text-right">{t('products.table.sellingPrice')}</th>
                  <th className="px-4 py-3 font-medium text-right">{t('products.table.stock')}</th>
                  <th className="px-4 py-3 font-medium">{t('products.table.status')}</th>
                  <th className="px-4 py-3 font-medium text-right">{t('products.table.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const isOut = p.current_stock <= 0
                  const isLow = !isOut && p.current_stock <= p.min_stock

                  return (
                    <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 rounded-lg bg-muted overflow-hidden flex items-center justify-center">
                            {p.image_url ? (
                              <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
                            ) : (
                              <PackageX className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          <div>
                            <div className="font-medium">{p.name}</div>
                            {p.brand && <div className="text-xs text-muted-foreground">{p.brand}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                      <td className="px-4 py-3">
                        {p.category ? <Badge variant="muted">{p.category.name}</Badge> : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">{formatCurrency(p.selling_price)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {(isOut || isLow) && <AlertTriangle className="h-3.5 w-3.5 text-warning" />}
                          <span className={isOut ? 'text-danger font-medium' : isLow ? 'text-warning font-medium' : ''}>
                            {p.current_stock}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {isOut ? (
                          <Badge variant="danger">{t('products.statusOut')}</Badge>
                        ) : isLow ? (
                          <Badge variant="warning">{t('products.statusLow')}</Badge>
                        ) : (
                          <Badge variant="success">{t('products.statusInStock')}</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEditForm(p)} aria-label={t('products.editAria')}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingProduct(p)}
                            aria-label={t('products.deleteAria')}
                            className="hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ProductFormDialog open={formOpen} onClose={() => setFormOpen(false)} product={editingProduct} />

      <ConfirmDialog
        open={!!deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirm={async () => {
          if (deletingProduct) {
            await deleteProduct.mutateAsync(deletingProduct.id)
            setDeletingProduct(null)
          }
        }}
        title={t('products.deleteTitle')}
        description={t('products.deleteConfirm', { name: deletingProduct?.name })}
        confirmLabel={t('common.delete')}
        isLoading={deleteProduct.isPending}
      />
    </div>
  )
}