import { useTranslation } from 'react-i18next'
import { BarChart3 } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function ReportsPage() {
  const { t } = useTranslation()
  return <ModulePlaceholder icon={BarChart3} title={t('nav.reports')} description="Ripoti za mauzo, faida, na hifadhi zitajengwa hapa." />
}
