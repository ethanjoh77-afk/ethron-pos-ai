import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2, Lock, Mail, Store, Building2, User, Phone, Sparkles, MailCheck } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

export default function RegisterPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const registerDemoBusiness = useAuthStore((s) => s.registerDemoBusiness)

  const [businessName, setBusinessName] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    const { error: registerError, needsEmailConfirmation: pending } = await registerDemoBusiness({
      email,
      password,
      businessName,
      fullName,
      phone: phone || undefined,
    })

    setIsSubmitting(false)

    if (registerError) {
      setError(registerError)
      return
    }

    if (pending) {
      setNeedsEmailConfirmation(true)
      return
    }

    navigate('/dashboard', { replace: true })
  }

  if (needsEmailConfirmation) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-surface px-4 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-secondary/20 blur-3xl" />
        <div className="w-full max-w-sm relative">
          <div className="glass-card p-8 text-center">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <MailCheck className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-lg font-semibold mb-2">{t('auth.register.title')}</h1>
            <p className="text-sm text-muted-foreground mb-6">{t('auth.register.confirmEmailNotice')}</p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center w-full rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-medium shadow-lg shadow-primary/25 transition hover:opacity-90"
            >
              {t('auth.register.signInLink')}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-surface px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-secondary/20 blur-3xl" />

      <div className="w-full max-w-sm relative">
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30">
              <Store className="h-5 w-5" />
            </div>
            <span className="text-xl font-semibold tracking-tight">ETHRON POS</span>
          </div>
        </div>

        <div className="glass-card p-8">
          <div className="mb-5 text-center">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary bg-primary/10 rounded-full px-3 py-1 mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              {t('auth.tryDemoLink')}
            </div>
            <h1 className="text-lg font-semibold">{t('auth.register.title')}</h1>
            <p className="text-sm text-muted-foreground mt-1">{t('auth.register.subtitle')}</p>
          </div>

          <p className="text-xs text-muted-foreground bg-muted/50 rounded-xl p-3 mb-5">{t('auth.register.demoNote')}</p>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="relative">
              <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder={t('auth.register.businessNamePlaceholder')}
                className="w-full rounded-xl border border-input bg-background/60 pl-10 pr-4 py-2.5 text-sm outline-none ring-offset-background transition focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t('auth.register.fullNamePlaceholder')}
                className="w-full rounded-xl border border-input bg-background/60 pl-10 pr-4 py-2.5 text-sm outline-none ring-offset-background transition focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('auth.register.phonePlaceholder')}
                className="w-full rounded-xl border border-input bg-background/60 pl-10 pr-4 py-2.5 text-sm outline-none ring-offset-background transition focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('auth.email')}
                className="w-full rounded-xl border border-input bg-background/60 pl-10 pr-4 py-2.5 text-sm outline-none ring-offset-background transition focus:ring-2 focus:ring-ring"
              />
            </div>

            <div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('auth.password')}
                  className="w-full rounded-xl border border-input bg-background/60 pl-10 pr-4 py-2.5 text-sm outline-none ring-offset-background transition focus:ring-2 focus:ring-ring"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1 ml-1">{t('auth.register.passwordHint')}</p>
            </div>

            {error && <p className="text-sm text-danger bg-danger/10 rounded-lg px-3 py-2">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                'w-full rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-medium',
                'shadow-lg shadow-primary/25 transition hover:opacity-90 active:scale-[0.99]',
                'flex items-center justify-center gap-2 disabled:opacity-60'
              )}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? t('auth.register.seedingData') : t('auth.register.submit')}
            </button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-5">
            {t('auth.register.haveAccount')}{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">
              {t('auth.register.signInLink')}
            </Link>
          </p>
        </div>

        <div className="mt-6 flex justify-center gap-2 text-xs text-muted-foreground">
          <button
            onClick={() => i18n.changeLanguage('sw')}
            className={cn('px-2 py-1 rounded-md', i18n.language === 'sw' && 'bg-muted font-medium text-foreground')}
          >
            Kiswahili
          </button>
          <span>/</span>
          <button
            onClick={() => i18n.changeLanguage('en')}
            className={cn('px-2 py-1 rounded-md', i18n.language === 'en' && 'bg-muted font-medium text-foreground')}
          >
            English
          </button>
        </div>
      </div>
    </div>
  )
}
