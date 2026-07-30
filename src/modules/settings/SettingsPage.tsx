import { useTranslation } from 'react-i18next'
import { Settings } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function SettingsPage() {
  const { t } = useTranslation()
  return <ModulePlaceholder icon={Settings} title={t('nav.settings')} description="Mipangilio ya biashara, kodi, lugha, na risiti itajengwa hapa." />
}
