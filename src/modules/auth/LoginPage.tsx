import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, Link } from 'react-router-dom'
import { Loader2, Lock, Mail, Store } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

export default function LoginPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const signIn = useAuthStore((s) => s.signIn)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    const { error: signInError } = await signIn(email, password)

    setIsSubmitting(false)

    if (signInError) {
      setError(signInError)
      return
    }

    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-surface px-4 relative overflow-hidden">
      {/* Ambient background accents */}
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
          <div className="mb-6 text-center">
            <h1 className="text-lg font-semibold">{t('auth.welcomeBack')}</h1>
            <p className="text-sm text-muted-foreground mt-1">{t('auth.signInSubtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('auth.password')}
                className="w-full rounded-xl border border-input bg-background/60 pl-10 pr-4 py-2.5 text-sm outline-none ring-offset-background transition focus:ring-2 focus:ring-ring"
              />
            </div>

            {error && (
              <p className="text-sm text-danger bg-danger/10 rounded-lg px-3 py-2">{error}</p>
            )}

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
              {t('auth.signIn')}
            </button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-5">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-primary font-medium hover:underline">
              {t('auth.tryDemoLink')}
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
