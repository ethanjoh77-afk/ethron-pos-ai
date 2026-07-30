import { useTranslation } from 'react-i18next'
import { Sparkles } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function AiAssistantPage() {
  const { t } = useTranslation()
  return (
    <ModulePlaceholder
      icon={Sparkles}
      title={t('nav.aiAssistant')}
      description="Moduli ya AI Product Recognition itatoa mapendekezo pekee — cashier ndiye anayefanya uamuzi wa mwisho wa mauzo."
    />
  )
}
