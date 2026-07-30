import { useTranslation } from 'react-i18next'
import { Users2 } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function SuppliersPage() {
  const { t } = useTranslation()
  return <ModulePlaceholder icon={Users2} title={t('nav.suppliers')} description="Usimamizi wa wasambazaji utajengwa hapa." />
}
