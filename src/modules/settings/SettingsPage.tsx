import { useEffect, useState, type FormEvent } from 'react'
import { Building2, Users, Loader2, Moon, Sun, Globe, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/authStore'
import { useTeamMembers, useUpdateBusiness } from './hooks/useSettings'
import { CreateEmployeeDialog } from './components/CreateEmployeeDialog'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const business = useAuthStore((s) => s.business)
  const profile = useAuthStore((s) => s.profile)
  const { data: team = [] } = useTeamMembers()
  const updateBusiness = useUpdateBusiness()

  const canEdit = profile?.role === 'owner' || profile?.role === 'admin'
  const canManageTeam = canEdit
  const [employeeDialogOpen, setEmployeeDialogOpen] = useState(false)

  const [form, setForm] = useState({
    name: '',
    tin_vrn: '',
    phone: '',
    email: '',
    address: '',
    currency: 'TZS',
    tax_rate: '18',
    default_language: 'sw' as 'sw' | 'en',
  })

  useEffect(() => {
    if (!business) return
    setForm({
      name: business.name,
      tin_vrn: business.tin_vrn ?? '',
      phone: business.phone ?? '',
      email: business.email ?? '',
      address: business.address ?? '',
      currency: business.currency,
      tax_rate: String(business.tax_rate),
      default_language: business.default_language,
    })
  }, [business])

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canEdit) return

    await updateBusiness.mutateAsync({
      name: form.name.trim(),
      tin_vrn: form.tin_vrn || null,
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
      currency: form.currency,
      tax_rate: parseFloat(form.tax_rate) || 0,
      default_language: form.default_language,
    })
  }

  function toggleDarkMode() {
    document.documentElement.classList.toggle('dark')
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h1 className="text-lg font-semibold">{t('nav.settings')}</h1>
        <p className="text-sm text-muted-foreground">{t('settings.subtitle')}</p>
      </div>

      {/* Business info */}
      <form onSubmit={handleSubmit} className="glass-card p-5 space-y-4">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Building2 className="h-4 w-4" />
          {t('settings.businessInfo')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Label>{t('settings.businessName')} *</Label>
            <Input value={form.name} onChange={(e) => update('name', e.target.value)} disabled={!canEdit} required />
          </div>

          <div>
            <Label>{t('settings.tinVrn')}</Label>
            <Input value={form.tin_vrn} onChange={(e) => update('tin_vrn', e.target.value)} disabled={!canEdit} />
          </div>

          <div>
            <Label>{t('settings.phone')}</Label>
            <Input value={form.phone} onChange={(e) => update('phone', e.target.value)} disabled={!canEdit} />
          </div>

          <div>
            <Label>{t('settings.email')}</Label>
            <Input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} disabled={!canEdit} />
          </div>

          <div>
            <Label>{t('settings.currency')}</Label>
            <Select value={form.currency} onChange={(e) => update('currency', e.target.value)} disabled={!canEdit}>
              <option value="TZS">{t('settings.currencyOptions.TZS')}</option>
              <option value="KES">{t('settings.currencyOptions.KES')}</option>
              <option value="UGX">{t('settings.currencyOptions.UGX')}</option>
              <option value="USD">{t('settings.currencyOptions.USD')}</option>
            </Select>
          </div>

          <div className="sm:col-span-2">
            <Label>{t('settings.address')}</Label>
            <Textarea rows={2} value={form.address} onChange={(e) => update('address', e.target.value)} disabled={!canEdit} />
          </div>

          <div>
            <Label>{t('settings.taxRate')}</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={form.tax_rate}
              onChange={(e) => update('tax_rate', e.target.value)}
              disabled={!canEdit}
            />
            <p className="text-xs text-muted-foreground mt-1">{t('settings.taxRateHint')}</p>
          </div>

          <div>
            <Label>{t('settings.defaultLanguage')}</Label>
            <Select
              value={form.default_language}
              onChange={(e) => update('default_language', e.target.value as 'sw' | 'en')}
              disabled={!canEdit}
            >
              <option value="sw">{t('settings.languageOptions.sw')}</option>
              <option value="en">{t('settings.languageOptions.en')}</option>
            </Select>
          </div>
        </div>

        {canEdit ? (
          <div className="flex justify-end pt-2 border-t border-border">
            <Button type="submit" disabled={updateBusiness.isPending}>
              {updateBusiness.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {t('settings.saveChanges')}
            </Button>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground pt-2 border-t border-border">
            {t('settings.editPermission')}
          </p>
        )}
      </form>

      {/* Appearance */}
      <div className="glass-card p-5 space-y-4">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Sun className="h-4 w-4" />
          {t('settings.appearance')}
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">{t('settings.darkLightMode')}</p>
            <p className="text-xs text-muted-foreground">{t('settings.darkLightHint')}</p>
          </div>
          <Button variant="outline" size="sm" onClick={toggleDarkMode}>
            <Moon className="h-3.5 w-3.5" />
            {t('settings.toggle')}
          </Button>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-4">
          <div>
            <p className="text-sm font-medium flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              {t('settings.interfaceLanguage')}
            </p>
            <p className="text-xs text-muted-foreground">{t('settings.interfaceLanguageHint')}</p>
          </div>
          <div className="flex gap-1.5">
            <Button
              size="sm"
              variant={i18n.language === 'sw' ? 'primary' : 'outline'}
              onClick={() => i18n.changeLanguage('sw')}
            >
              {t('settings.languageOptions.sw')}
            </Button>
            <Button
              size="sm"
              variant={i18n.language === 'en' ? 'primary' : 'outline'}
              onClick={() => i18n.changeLanguage('en')}
            >
              {t('settings.languageOptions.en')}
            </Button>
          </div>
        </div>
      </div>

      {/* Team */}
      <div className="glass-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Users className="h-4 w-4" />
            {t('settings.teamCount', { count: team.length })}
          </h2>
          {canManageTeam && (
            <Button size="sm" onClick={() => setEmployeeDialogOpen(true)}>
              <UserPlus className="h-3.5 w-3.5" />
              {t('settings.addEmployee')}
            </Button>
          )}
        </div>
        <div className="divide-y divide-border">
          {team.map((member) => (
            <div key={member.id} className="flex items-center justify-between py-2.5">
              <div>
                <p className="text-sm font-medium">{member.full_name}</p>
                {member.phone && <p className="text-xs text-muted-foreground">{member.phone}</p>}
              </div>
              <Badge variant={member.is_active ? 'muted' : 'danger'}>{t(`roles.${member.role}`)}</Badge>
            </div>
          ))}
        </div>
      </div>

      <CreateEmployeeDialog open={employeeDialogOpen} onClose={() => setEmployeeDialogOpen(false)} />
    </div>
  )
}
