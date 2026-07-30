import { useTranslation } from 'react-i18next'
import { Undo2 } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function ReturnsPage() {
  const { t } = useTranslation()
  return <ModulePlaceholder icon={Undo2} title={t('nav.returns')} description="Usimamizi wa marejesho utajengwa hapa." />
}
