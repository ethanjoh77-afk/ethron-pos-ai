import { useTranslation } from 'react-i18next'
import { Truck } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function PurchasesPage() {
  const { t } = useTranslation()
  return <ModulePlaceholder icon={Truck} title={t('nav.purchases')} description="Usimamizi wa manunuzi utajengwa hapa." />
}
