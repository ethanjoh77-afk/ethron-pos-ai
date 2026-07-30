import { useTranslation } from 'react-i18next'
import { LayoutDashboard } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function DashboardPage() {
  const { t } = useTranslation()
  return (
    <ModulePlaceholder
      icon={LayoutDashboard}
      title={t('nav.dashboard')}
      description="Msingi umejengwa. Vipengele vya Dashibodi (mauzo ya leo, faida, chati, tahadhari za stock) vitajengwa hatua inayofuata."
    />
  )
}
