import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useCreateCustomer, useUpdateCustomer } from '../hooks/useCustomers'
import type { Customer } from '@/types/database'

interface CustomerFormDialogProps {
  open: boolean
  onClose: () => void
  customer?: Customer | null
}

const emptyForm = {
  name: '',
  phone: '',
  email: '',
  is_active: true,
}

export function CustomerFormDialog({ open, onClose, customer }: CustomerFormDialogProps) {
  const { t } = useTranslation()
  const isEditing = !!customer
  const createCustomer = useCreateCustomer()
  const updateCustomer = useUpdateCustomer()

  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (!open) return
    if (customer) {
      setForm({
        name: customer.name,
        phone: customer.phone ?? '',
        email: customer.email ?? '',
        is_active: customer.is_active,
      })
    } else {
      setForm(emptyForm)
    }
  }, [open, customer])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const input = {
      name: form.name.trim(),
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      is_active: form.is_active,
    }

    if (isEditing && customer) {
      await updateCustomer.mutateAsync({ id: customer.id, input })
    } else {
      await createCustomer.mutateAsync(input)
    }
    onClose()
  }

  const isSaving = createCustomer.isPending || updateCustomer.isPending

  return (
    <Dialog open={open} onClose={onClose} title={isEditing ? t('customers.form.editTitle') : t('customers.form.addTitle')} size="sm">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <Label>{t('customers.form.name')}</Label>
          <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('customers.form.namePlaceholder')} />
        </div>
        <div>
          <Label>{t('customers.form.phone')}</Label>
          <Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={t('customers.form.phonePlaceholder')} />
        </div>
        <div>
          <Label>{t('customers.form.email')}</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={t('customers.form.emailPlaceholder')} />
        </div>
        {isEditing && (
          <div>
            <Label>{t('customers.form.status')}</Label>
            <Select value={form.is_active ? 'active' : 'inactive'} onChange={(e) => setForm({ ...form, is_active: e.target.value === 'active' })}>
              <option value="active">{t('customers.active')}</option>
              <option value="inactive">{t('customers.inactive')}</option>
            </Select>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {isEditing ? t('customers.form.saveChanges') : t('customers.form.addCustomer')}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}