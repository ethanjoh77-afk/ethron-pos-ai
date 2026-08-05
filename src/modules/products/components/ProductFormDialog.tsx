import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Loader2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'
import { useCategories, useCreateProduct, useUpdateProduct } from '../hooks/useProducts'
import { productsService } from '../api/productsService'
import { CategoryQuickAddDialog } from './CategoryQuickAddDialog'
import { ProductImageUpload } from './ProductImageUpload'
import type { Product } from '@/types/database'

interface ProductFormDialogProps {
  open: boolean
  onClose: () => void
  product?: Product | null // when set, dialog edits instead of creates
}

const emptyForm = {
  name: '',
  category_id: '',
  brand: '',
  barcode: '',
  buying_price: '',
  selling_price: '',
  min_stock: '5',
  max_stock: '',
  opening_stock: '0',
  description: '',
  color: '',
  size: '',
  weight: '',
  expiry_date: '',
  status: 'active' as Product['status'],
  image_url: null as string | null,
}

export function ProductFormDialog({ open, onClose, product }: ProductFormDialogProps) {
  const { t } = useTranslation()
  const isEditing = !!product
  const businessId = useAuthStore((s) => s.business?.id)
  const { data: categories = [] } = useCategories()
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()

  const [form, setForm] = useState(emptyForm)
  const [skuPreview, setSkuPreview] = useState<string>('')
  const [skuLoading, setSkuLoading] = useState(false)
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false)

  useEffect(() => {
    if (!open) return

    if (product) {
      setForm({
        name: product.name,
        category_id: product.category_id ?? '',
        brand: product.brand ?? '',
        barcode: product.barcode ?? '',
        buying_price: String(product.buying_price),
        selling_price: String(product.selling_price),
        min_stock: String(product.min_stock),
        max_stock: product.max_stock != null ? String(product.max_stock) : '',
        opening_stock: '0',
        description: product.description ?? '',
        color: product.color ?? '',
        size: product.size ?? '',
        weight: product.weight != null ? String(product.weight) : '',
        expiry_date: product.expiry_date ?? '',
        status: product.status,
        image_url: product.image_url,
      })
      setSkuPreview(product.sku)
    } else {
      setForm(emptyForm)
      setSkuPreview('')
    }
  }, [open, product])

  // Auto-generate SKU preview whenever the category changes (create mode only)
  useEffect(() => {
    if (isEditing || !form.category_id || !businessId) return

    let cancelled = false
    setSkuLoading(true)
    productsService
      .generateSku(businessId, form.category_id)
      .then((sku) => {
        if (!cancelled) setSkuPreview(sku)
      })
      .catch(() => {
        if (!cancelled) setSkuPreview('')
      })
      .finally(() => {
        if (!cancelled) setSkuLoading(false)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.category_id, isEditing, businessId])

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !skuPreview) return

    const payload = {
      name: form.name.trim(),
      category_id: form.category_id || null,
      brand: form.brand || null,
      barcode: form.barcode || null,
      buying_price: parseFloat(form.buying_price) || 0,
      selling_price: parseFloat(form.selling_price) || 0,
      min_stock: parseFloat(form.min_stock) || 0,
      max_stock: form.max_stock ? parseFloat(form.max_stock) : null,
      description: form.description || null,
      color: form.color || null,
      size: form.size || null,
      weight: form.weight ? parseFloat(form.weight) : null,
      expiry_date: form.expiry_date || null,
      status: form.status,
      image_url: form.image_url,
    }

    if (isEditing && product) {
      await updateProduct.mutateAsync({ id: product.id, input: payload })
    } else {
      await createProduct.mutateAsync({
        ...payload,
        sku: skuPreview,
        opening_stock: parseFloat(form.opening_stock) || 0,
      })
    }

    onClose()
  }

  const isSaving = createProduct.isPending || updateProduct.isPending

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title={isEditing ? t('products.form.editTitle') : t('products.form.addTitle')}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label>{t('products.form.image')}</Label>
            <ProductImageUpload
              value={form.image_url}
              onChange={(url) => update('image_url', url)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label>{t('products.form.name')}</Label>
              <Input value={form.name} onChange={(e) => update('name', e.target.value)} required autoFocus />
            </div>

            <div>
              <Label>{t('products.form.category')}</Label>
              <div className="flex gap-2">
                <Select
                  value={form.category_id}
                  onChange={(e) => update('category_id', e.target.value)}
                  required
                >
                  <option value="">{t('products.form.selectCategory')}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
                <Button type="button" variant="outline" size="icon" onClick={() => setCategoryDialogOpen(true)}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div>
              <Label>{t('products.form.sku')}</Label>
              <Input
                value={skuLoading ? t('products.form.skuGenerating') : skuPreview}
                readOnly
                disabled
                className="bg-muted font-mono"
              />
            </div>

            <div>
              <Label>{t('products.form.barcode')}</Label>
              <Input value={form.barcode} onChange={(e) => update('barcode', e.target.value)} placeholder={t('products.form.barcodePlaceholder')} />
            </div>

            <div>
              <Label>{t('products.form.brand')}</Label>
              <Input value={form.brand} onChange={(e) => update('brand', e.target.value)} />
            </div>

            <div>
              <Label>{t('products.form.buyingPrice')}</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={form.buying_price}
                onChange={(e) => update('buying_price', e.target.value)}
              />
            </div>

            <div>
              <Label>{t('products.form.sellingPrice')}</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={form.selling_price}
                onChange={(e) => update('selling_price', e.target.value)}
                required
              />
            </div>

            {!isEditing && (
              <div>
                <Label>{t('products.form.openingStock')}</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.opening_stock}
                  onChange={(e) => update('opening_stock', e.target.value)}
                />
              </div>
            )}

            <div>
              <Label>{t('products.form.minStock')}</Label>
              <Input
                type="number"
                min="0"
                value={form.min_stock}
                onChange={(e) => update('min_stock', e.target.value)}
              />
            </div>

            <div>
              <Label>{t('products.form.maxStock')}</Label>
              <Input
                type="number"
                min="0"
                value={form.max_stock}
                onChange={(e) => update('max_stock', e.target.value)}
              />
            </div>

            <div>
              <Label>{t('products.form.color')}</Label>
              <Input value={form.color} onChange={(e) => update('color', e.target.value)} />
            </div>

            <div>
              <Label>{t('products.form.size')}</Label>
              <Input value={form.size} onChange={(e) => update('size', e.target.value)} />
            </div>

            <div>
              <Label>{t('products.form.weight')}</Label>
              <Input type="number" step="0.001" min="0" value={form.weight} onChange={(e) => update('weight', e.target.value)} />
            </div>

            <div>
              <Label>{t('products.form.expiryDate')}</Label>
              <Input type="date" value={form.expiry_date} onChange={(e) => update('expiry_date', e.target.value)} />
            </div>

            <div>
              <Label>{t('products.form.status')}</Label>
              <Select value={form.status} onChange={(e) => update('status', e.target.value as Product['status'])}>
                <option value="active">{t('products.form.statusActive')}</option>
                <option value="inactive">{t('products.form.statusInactive')}</option>
                <option value="discontinued">{t('products.form.statusDiscontinued')}</option>
              </Select>
            </div>

            <div className="sm:col-span-2">
              <Label>{t('products.form.description')}</Label>
              <Textarea rows={3} value={form.description} onChange={(e) => update('description', e.target.value)} />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button type="button" variant="ghost" onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={isSaving || (!isEditing && !skuPreview)}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? t('products.form.saveChanges') : t('products.form.addProduct')}
            </Button>
          </div>
        </form>
      </Dialog>

      <CategoryQuickAddDialog
        open={categoryDialogOpen}
        onClose={() => setCategoryDialogOpen(false)}
        onCreated={(category) => update('category_id', category.id)}
      />
    </>
  )
}