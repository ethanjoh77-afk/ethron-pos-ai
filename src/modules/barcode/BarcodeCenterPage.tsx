import { useTranslation } from 'react-i18next'
import { ScanBarcode } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function BarcodeCenterPage() {
  const { t } = useTranslation()
  return (
    <ModulePlaceholder
      icon={ScanBarcode}
      title={t('nav.barcodeCenter')}
      description="Kuzalisha barcode/QR na kuchapisha label kutajengwa hapa."
    />
  )
}
