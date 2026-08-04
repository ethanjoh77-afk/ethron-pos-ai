import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Search, Plus, PackageX } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, cn } from '@/lib/utils'
import { useProducts, useCategories } from '@/modules/products/hooks/useProducts'
import { useCartStore } from '../store/cartStore'
import type { ProductWithCategory } from '@/types/database'

export function ProductSearchGrid() {
  const { t } = useTranslation()
  const { data: products = [] } = useProducts()
  const { data: categories = [] } = useCategories()
  const addProduct = useCartStore((s) => s.addProduct)

  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (p.status !== 'active') return false
      const matchesCategory = !categoryId || p.category_id === categoryId
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        (p.barcode ?? '').toLowerCase() === search.toLowerCase()
      return matchesCategory && matchesSearch
    })
  }, [products, search, categoryId])

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    // Barcode scanners "type" the code fast and send Enter — jump straight to cart
    if (e.key !== 'Enter') return
    const exact = products.find(
      (p) => p.barcode && p.barcode.toLowerCase() === search.toLowerCase()
    )
    if (exact) {
      addProduct(exact)
      setSearch('')
    }
  }

  function handleAdd(product: ProductWithCategory) {
    addProduct(product)
    searchRef.current?.focus()
  }

  return (
    <div className="flex flex-col h-full">
      <div className="relative mb-3">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={searchRef}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t('pos.searchOrScan')}
          className="pl-10 h-11"
          autoFocus
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-3 -mx-1 px-1">
        <button
          onClick={() => setCategoryId(null)}
          className={cn(
            'shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition',
            !categoryId ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted'
          )}
        >
          {t('pos.allCategories')}
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoryId(c.id)}
            className={cn(
              'shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition',
              categoryId === c.id
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border hover:bg-muted'
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-16 text-muted-foreground">
            <PackageX className="h-8 w-8 mb-2" />
            <p className="text-sm">{t('pos.noMatchingProducts')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((p) => {
              const isOut = p.current_stock <= 0
              return (
                <button
                  key={p.id}
                  onClick={() => !isOut && handleAdd(p)}
                  disabled={isOut}
                  className={cn(
                    'glass-card text-left p-3 transition hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-40 disabled:pointer-events-none'
                  )}
                >
                  <div className="h-20 rounded-xl bg-muted overflow-hidden flex items-center justify-center mb-2">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
                    ) : (
                      <Plus className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  <p className="text-sm font-medium leading-tight line-clamp-2">{p.name}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-sm font-semibold text-primary">
                      {formatCurrency(p.selling_price)}
                    </span>
                    <Badge variant={isOut ? 'danger' : 'muted'} className="text-[10px] px-1.5 py-0.5">
                      {isOut ? t('pos.outOfStock') : t('pos.stockCount', { count: p.current_stock })}
                    </Badge>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}