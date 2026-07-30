import { useState, type FormEvent } from 'react'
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
    <Dialog open={open} onClose={onClose} title="Ongeza Kategoria" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label>Jina la Kategoria</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="mfano: Vipodozi" required />
        </div>
        <div>
          <Label>Kifupi cha SKU</Label>
          <Input
            value={skuPrefix}
            onChange={(e) => setSkuPrefix(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            placeholder="mfano: COS"
            maxLength={6}
            required
          />
          <p className="text-xs text-muted-foreground mt-1">Itatumika kama COS-0001, COS-0002...</p>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Ghairi
          </Button>
          <Button type="submit" disabled={createCategory.isPending}>
            Hifadhi
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
