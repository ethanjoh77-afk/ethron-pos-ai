import { useTranslation } from 'react-i18next'
import { Users } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function CustomersPage() {
  const { t } = useTranslation()
  return <ModulePlaceholder icon={Users} title={t('nav.customers')} description="Usimamizi wa wateja utajengwa hapa." />
}
