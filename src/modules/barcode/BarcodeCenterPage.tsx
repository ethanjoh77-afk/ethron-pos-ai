import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Search, Printer, Wand2, CheckSquare, Square, ScanBarcode } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useProducts, useUpdateProduct } from '@/modules/products/hooks/useProducts'
import { BarcodeCanvas } from './components/BarcodeCanvas'
import { QrCodeImage } from './components/QrCodeImage'
import { LabelPrintSheet } from './components/LabelPrintSheet'
import { toast } from '@/components/ui/toast'
import i18n from '@/i18n'
import type { ProductWithCategory } from '@/types/database'

export default function BarcodeCenterPage() {
  const { t } = useTranslation()
  const { data: products = [], isLoading } = useProducts()
  const updateProduct = useUpdateProduct()

  const [search, setSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [printMode, setPrintMode] = useState(false)

  const filtered = useMemo(() => {
    if (!search) return products
    const q = search.toLowerCase()
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode ?? '').toLowerCase().includes(q)
    )
  }, [products, search])

  const withoutBarcode = products.filter((p) => !p.barcode)

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectAllVisible() {
    setSelectedIds(new Set(filtered.map((p) => p.id)))
  }

  function clearSelection() {
    setSelectedIds(new Set())
  }

  async function generateBarcodeFor(product: ProductWithCategory) {
    await updateProduct.mutateAsync({ id: product.id, input: { barcode: product.sku } })
  }

  async function generateAllMissing() {
    if (withoutBarcode.length === 0) return
    for (const p of withoutBarcode) {
      await updateProduct.mutateAsync({ id: p.id, input: { barcode: p.sku } })
    }
    toast(i18n.t('barcode.toastGenerated', { count: withoutBarcode.length }))
  }

  const selectedProducts = products.filter((p) => selectedIds.has(p.id))

  if (printMode) {
    return (
      <div>
        <div className="flex items-center justify-between mb-4 print:hidden">
          <h1 className="text-lg font-semibold">{t('barcode.printModeTitle', { count: selectedProducts.length })}</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPrintMode(false)}>
              {t('barcode.back')}
            </Button>
            <Button onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              {t('barcode.print')}
            </Button>
          </div>
        </div>
        <div className="glass-card">
          <LabelPrintSheet products={selectedProducts} />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold">{t('barcode.title')}</h1>
          <p className="text-sm text-muted-foreground">
            {t('barcode.subtitleCount', { count: products.length, missing: withoutBarcode.length })}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {withoutBarcode.length > 0 && (
            <Button variant="outline" onClick={generateAllMissing} disabled={updateProduct.isPending}>
              <Wand2 className="h-4 w-4" />
              {t('barcode.generateAllMissing', { count: withoutBarcode.length })}
            </Button>
          )}
          <Button onClick={() => setPrintMode(true)} disabled={selectedIds.size === 0}>
            <Printer className="h-4 w-4" />
            {t('barcode.printLabels', { count: selectedIds.size })}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('barcode.searchPlaceholder')}
            className="pl-10"
          />
        </div>
        <button onClick={selectAllVisible} className="text-xs font-medium text-primary hover:underline">
          {t('barcode.selectAllVisible')}
        </button>
        <button onClick={clearSelection} className="text-xs font-medium text-muted-foreground hover:underline">
          {t('barcode.clearSelection')}
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">{t('common.loading')}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center px-6">
            <ScanBarcode className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">{t('barcode.noProducts')}</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((p) => {
              const isSelected = selectedIds.has(p.id)
              return (
                <div key={p.id} className="flex items-center gap-3 p-3 hover:bg-muted/40">
                  <button onClick={() => toggleSelect(p.id)} className="shrink-0 text-muted-foreground">
                    {isSelected ? (
                      <CheckSquare className="h-4.5 w-4.5 text-primary" />
                    ) : (
                      <Square className="h-4.5 w-4.5" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{p.sku}</p>
                  </div>

                  {p.barcode ? (
                    <div className="flex items-center gap-3 shrink-0">
                      <BarcodeCanvas value={p.barcode} width={1.2} height={30} fontSize={9} />
                      <QrCodeImage value={p.barcode} size={44} />
                      <Badge variant="success">{t('barcode.hasBarcode')}</Badge>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="warning">{t('barcode.noBarcode')}</Badge>
                      <Button size="sm" variant="outline" onClick={() => generateBarcodeFor(p)} disabled={updateProduct.isPending}>
                        <Wand2 className="h-3.5 w-3.5" />
                        {t('barcode.generate')}
                      </Button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
