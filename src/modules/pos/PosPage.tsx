import { useTranslation } from 'react-i18next'
import { ShoppingCart } from 'lucide-react'
import ModulePlaceholder from '@/components/shared/ModulePlaceholder'

export default function PosPage() {
  const { t } = useTranslation()
  return (
    <ModulePlaceholder
      icon={ShoppingCart}
      title={t('nav.pos')}
      description="Skrini ya mauzo (POS) itajengwa hapa: cart, malipo, barcode scan, na risiti."
    />
  )
}
