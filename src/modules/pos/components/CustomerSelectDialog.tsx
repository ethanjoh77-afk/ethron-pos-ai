import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { UserPlus, X } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useCustomers, useCreateCustomer } from '../hooks/usePos'

export function CustomerSelectDialog({
  open,
  onClose,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  onSelect: (customerId: string | null) => void
}) {
  const { t } = useTranslation()
  const { data: customers = [] } = useCustomers()
  const createCustomer = useCreateCustomer()
  const [search, setSearch] = useState('')
  const [showNewForm, setShowNewForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')

  const filtered = customers.filter(
    (c) => !search || c.name.toLowerCase().includes(search.toLowerCase()) || (c.phone ?? '').includes(search)
  )

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    const customer = await createCustomer.mutateAsync({ name: newName.trim(), phone: newPhone || undefined })
    onSelect(customer.id)
    setNewName('')
    setNewPhone('')
    setShowNewForm(false)
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title={t('pos.selectCustomer')} size="sm">
      <div className="space-y-3">
        <button
          onClick={() => {
            onSelect(null)
            onClose()
          }}
          className="w-full text-left text-sm px-3 py-2.5 rounded-xl border border-border hover:bg-muted transition"
        >
          {t('pos.walkInLabel')}
        </button>

        {!showNewForm ? (
          <>
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('pos.searchCustomer')}
            />
            <div className="max-h-56 overflow-y-auto space-y-1">
              {filtered.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    onSelect(c.id)
                    onClose()
                  }}
                  className="w-full text-left text-sm px-3 py-2.5 rounded-xl hover:bg-muted transition flex items-center justify-between"
                >
                  <span>{c.name}</span>
                  {c.phone && <span className="text-xs text-muted-foreground">{c.phone}</span>}
                </button>
              ))}
            </div>
            <Button type="button" variant="outline" className="w-full" onClick={() => setShowNewForm(true)}>
              <UserPlus className="h-4 w-4" />
              {t('pos.addNewCustomer')}
            </Button>
          </>
        ) : (
          <form onSubmit={handleCreate} className="space-y-3 border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <Label className="mb-0">{t('pos.newCustomer')}</Label>
              <button type="button" onClick={() => setShowNewForm(false)} className="text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={t('pos.namePlaceholder')} required autoFocus />
            <Input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder={t('pos.phoneOptionalPlaceholder')} />
            <Button type="submit" className="w-full" disabled={createCustomer.isPending}>
              {t('pos.saveAndSelect')}
            </Button>
          </form>
        )}
      </div>
    </Dialog>
  )
}