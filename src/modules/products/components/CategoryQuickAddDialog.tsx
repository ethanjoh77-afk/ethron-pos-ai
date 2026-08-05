import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useCreateCategory } from '../hooks/useProducts'
import type { Category } from '@/types/database'

export function CategoryQuickAddDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  onCreated: (category: Category) => void
}) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [skuPrefix, setSkuPrefix] = useState('')
  const createCategory = useCreateCategory()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || !skuPrefix.trim()) return

    const category = await createCategory.mutateAsync({ name: name.trim(), skuPrefix: skuPrefix.trim() })
    onCreated(category)
    setName('')
    setSkuPrefix('')
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title={t('products.categoryDialog.title')} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label>{t('products.categoryDialog.name')}</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('products.categoryDialog.namePlaceholder')} required />
        </div>
        <div>
          <Label>{t('products.categoryDialog.skuPrefix')}</Label>
          <Input
            value={skuPrefix}
            onChange={(e) => setSkuPrefix(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            placeholder={t('products.categoryDialog.skuPrefixPlaceholder')}
            maxLength={6}
            required
          />
          <p className="text-xs text-muted-foreground mt-1">{t('products.categoryDialog.skuPrefixHint')}</p>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={createCategory.isPending}>
            {t('common.save')}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
