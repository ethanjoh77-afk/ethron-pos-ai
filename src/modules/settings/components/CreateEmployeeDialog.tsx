import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'
import { useCreateEmployee } from '../hooks/useSettings'
import type { UserRole } from '@/types/database'

export function CreateEmployeeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const myRole = useAuthStore((s) => s.profile?.role)
  const createEmployee = useCreateEmployee()

  const availableRoles: UserRole[] =
    myRole === 'owner'
      ? ['admin', 'manager', 'cashier', 'store_keeper']
      : ['manager', 'cashier', 'store_keeper']

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    role: availableRoles[0],
  })

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function reset() {
    setForm({ full_name: '', email: '', phone: '', password: '', role: availableRoles[0] })
  }

  function handleClose() {
    reset()
    onClose()
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    await createEmployee.mutateAsync({
      email: form.email.trim(),
      password: form.password,
      full_name: form.full_name.trim(),
      phone: form.phone || undefined,
      role: form.role,
    })

    handleClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} title={t('settings.employeeForm.title')} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label>{t('settings.employeeForm.fullName')} *</Label>
          <Input value={form.full_name} onChange={(e) => update('full_name', e.target.value)} required autoFocus />
        </div>

        <div>
          <Label>{t('settings.employeeForm.email')} *</Label>
          <Input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required />
        </div>

        <div>
          <Label>{t('settings.employeeForm.phone')}</Label>
          <Input value={form.phone} onChange={(e) => update('phone', e.target.value)} />
        </div>

        <div>
          <Label>{t('settings.employeeForm.tempPassword')} *</Label>
          <Input
            type="password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            minLength={8}
            required
          />
          <p className="text-xs text-muted-foreground mt-1">
            {t('settings.employeeForm.tempPasswordHint')}
          </p>
        </div>

        <div>
          <Label>{t('settings.employeeForm.role')} *</Label>
          <Select value={form.role} onChange={(e) => update('role', e.target.value as UserRole)}>
            {availableRoles.map((r) => (
              <option key={r} value={r}>
                {t(`roles.${r}`)}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button type="button" variant="ghost" onClick={handleClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={createEmployee.isPending}>
            {createEmployee.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {t('settings.employeeForm.submit')}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
