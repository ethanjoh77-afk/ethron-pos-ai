import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useCreateSupplier, useUpdateSupplier } from '../hooks/useSuppliers'
import type { Supplier } from '@/types/database'

interface SupplierFormDialogProps {
  open: boolean
  onClose: () => void
  supplier?: Supplier | null
}

const emptyForm = {
  name: '',
  phone: '',
  email: '',
  address: '',
  is_active: true,
}

export function SupplierFormDialog({ open, onClose, supplier }: SupplierFormDialogProps) {
  const { t } = useTranslation()
  const isEditing = !!supplier
  const createSupplier = useCreateSupplier()
  const updateSupplier = useUpdateSupplier()

  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (!open) return
    if (supplier) {
      setForm({
        name: supplier.name,
        phone: supplier.phone ?? '',
        email: supplier.email ?? '',
        address: supplier.address ?? '',
        is_active: supplier.is_active,
      })
    } else {
      setForm(emptyForm)
    }
  }, [open, supplier])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const input = {
      name: form.name.trim(),
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      address: form.address.trim() || null,
      is_active: form.is_active,
    }

    if (isEditing && supplier) {
      await updateSupplier.mutateAsync({ id: supplier.id, input })
    } else {
      await createSupplier.mutateAsync(input)
    }
    onClose()
  }

  const isSaving = createSupplier.isPending || updateSupplier.isPending

  return (
    <Dialog open={open} onClose={onClose} title={isEditing ? t('suppliers.form.editTitle') : t('suppliers.form.addTitle')} size="sm">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <Label>{t('suppliers.form.name')}</Label>
          <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('suppliers.form.namePlaceholder')} />
        </div>
        <div>
          <Label>{t('suppliers.form.phone')}</Label>
          <Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={t('suppliers.form.phonePlaceholder')} />
        </div>
        <div>
          <Label>{t('suppliers.form.email')}</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={t('suppliers.form.emailPlaceholder')} />
        </div>
        <div>
          <Label>{t('suppliers.form.address')}</Label>
          <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder={t('suppliers.form.addressPlaceholder')} />
        </div>
        {isEditing && (
          <div>
            <Label>{t('suppliers.form.status')}</Label>
            <Select value={form.is_active ? 'active' : 'inactive'} onChange={(e) => setForm({ ...form, is_active: e.target.value === 'active' })}>
              <option value="active">{t('suppliers.active')}</option>
              <option value="inactive">{t('suppliers.inactive')}</option>
            </Select>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {isEditing ? t('suppliers.form.saveChanges') : t('suppliers.form.addSupplier')}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
