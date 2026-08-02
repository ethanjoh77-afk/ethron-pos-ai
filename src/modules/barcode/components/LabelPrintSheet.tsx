import { formatCurrency } from '@/lib/utils'
import { BarcodeCanvas } from './BarcodeCanvas'
import { QrCodeImage } from './QrCodeImage'
import type { ProductWithCategory } from '@/types/database'

export function LabelPrintSheet({ products }: { products: ProductWithCategory[] }) {
  return (
    <div id="barcode-labels" className="grid grid-cols-3 gap-3 p-4">
      {products.map((p) => (
        <div key={p.id} className="border border-dashed border-border rounded-lg p-2 flex flex-col items-center text-center break-inside-avoid">
          <p className="text-xs font-medium truncate w-full">{p.name}</p>
          <p className="text-xs font-semibold text-primary mb-1">{formatCurrency(p.selling_price)}</p>
          <div className="flex items-center gap-2">
            <BarcodeCanvas value={p.barcode || p.sku} width={1.3} height={32} fontSize={9} />
            <QrCodeImage value={p.barcode || p.sku} size={48} />
          </div>
        </div>
      ))}
    </div>
  )
}