import { useTranslation } from 'react-i18next'
import { Receipt } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function ExpensesPage() {
  const { t } = useTranslation()
  return <ModulePlaceholder icon={Receipt} title={t('nav.expenses')} description="Usimamizi wa matumizi utajengwa hapa." />
}
