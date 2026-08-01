import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Eye, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/stores/authStore'
import { useReturns } from './hooks/useReturns'
import type { SaleWithItems, ReturnWithItems } from '@/types/database'
import ReturnFormDialog from './components/ReturnFormDialog'
import { Badge } from '@/components/ui/badge'
import { RETURN_REASON_LABELS, ENGLISH_RETURN_REASON_LABELS } from './constants'
import { DateRangeFilter } from '@/modules/reports/components/DateRangeFilter'

export default function ReturnsPage() {
  const { t, i18n } = useTranslation()
  const { business } = useAuth()
  const businessId = business?.id || null
  const { returns, completedSales, isLoading, loadReturns, loadCompletedSales, createReturn } =
    useReturns(businessId)

  const [showFormDialog, setShowFormDialog] = useState(false)
  const [selectedSale, setSelectedSale] = useState<SaleWithItems | null>(null)
  const [selectedReturn, setSelectedReturn] = useState<ReturnWithItems | null>(null)
  const [showDetailDialog, setShowDetailDialog] = useState(false)
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  })

  useEffect(() => {
    loadReturns()
    loadCompletedSales()
  }, [loadReturns, loadCompletedSales])

  const handleCreateReturnClick = async (sale: SaleWithItems) => {
    setSelectedSale(sale)
    setShowFormDialog(true)
  }

  const handleReturnFormSubmit = async (
    items: Array<{ sale_item_id: string; quantity: number }>,
    reason: string
  ) => {
    if (selectedSale) {
      const success = await createReturn(selectedSale.id, items, reason)
      if (success) {
        setShowFormDialog(false)
        setSelectedSale(null)
      }
    }
  }

  const handleViewReturn = (ret: ReturnWithItems) => {
    setSelectedReturn(ret)
    setShowDetailDialog(true)
  }

  const filteredReturns = returns.filter(ret => {
    const retDate = ret.created_at.split('T')[0]
    return retDate >= dateRange.startDate && retDate <= dateRange.endDate
  })

  const getReasonLabel = (reason: string): string => {
    if (i18n.language === 'sw') {
      return RETURN_REASON_LABELS[reason] || reason
    }
    return ENGLISH_RETURN_REASON_LABELS[reason] || reason
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('nav.returns')}</h1>
          <p className="text-sm text-slate-600 mt-1">{t('returns.description')}</p>
        </div>
        <Button onClick={() => setShowFormDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {t('returns.newReturn')}
        </Button>
      </div>

      {/* Filters */}
      <DateRangeFilter
        startDate={dateRange.startDate}
        endDate={dateRange.endDate}
        onStartDateChange={date => setDateRange(prev => ({ ...prev, startDate: date }))}
        onEndDateChange={date => setDateRange(prev => ({ ...prev, endDate: date }))}
      />

      {/* Returns List */}
      <div className="border rounded-lg overflow-hidden bg-white">
        {filteredReturns.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">
                    {t('returns.returnNumber')}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">
                    {t('returns.invoice')}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">
                    {t('returns.reason')}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">
                    {t('returns.totalReturned')}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">
                    {t('returns.refundAmount')}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">
                    {t('common.date')}
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">
                    {t('common.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredReturns.map(ret => (
                  <tr key={ret.id} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-semibold">{ret.return_number}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm">{ret.sale?.invoice_number || '-'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary">{getReasonLabel(ret.reason)}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">{ret.subtotal_returned.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {ret.refund_amount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {new Date(ret.created_at).toLocaleDateString(i18n.language)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex gap-1 justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewReturn(ret)}
                          title={t('common.view')}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500">
            {isLoading ? t('common.loading') : t('common.noData')}
          </div>
        )}
      </div>

      {/* Return Form Dialog */}
      <ReturnFormDialog
        isOpen={showFormDialog}
        onClose={() => {
          setShowFormDialog(false)
          setSelectedSale(null)
        }}
        sale={selectedSale}
        isLoading={isLoading}
        onSubmit={handleReturnFormSubmit}
      />

      {/* Return Detail Dialog */}
      {selectedReturn && (
        <ReturnDetailDialog
          return={selectedReturn}
          isOpen={showDetailDialog}
          onClose={() => {
            setShowDetailDialog(false)
            setSelectedReturn(null)
          }}
        />
      )}
    </div>
  )
}

// Return Detail Dialog Component
function ReturnDetailDialog({
  return: ret,
  isOpen,
  onClose,
}: {
  return: ReturnWithItems
  isOpen: boolean
  onClose: () => void
}) {
  const { t, i18n } = useTranslation()

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">{t('returns.returnDetails')}</h2>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Header Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase">{t('returns.returnNumber')}</label>
                  <p className="font-mono text-sm font-semibold mt-1">{ret.return_number}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase">{t('returns.invoice')}</label>
                  <p className="font-mono text-sm font-semibold mt-1">{ret.sale?.invoice_number || '-'}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase">{t('returns.reason')}</label>
                  <p className="text-sm mt-1">{ret.reason}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase">{t('common.date')}</label>
                  <p className="text-sm mt-1">
                    {new Date(ret.created_at).toLocaleDateString(i18n.language)}
                  </p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="font-semibold mb-3">{t('returns.returnedItems')}</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 border-b">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">
                          {t('common.product')}
                        </th>
                        <th className="px-3 py-2 text-center text-xs font-semibold text-slate-600">
                          {t('common.qty')}
                        </th>
                        <th className="px-3 py-2 text-right text-xs font-semibold text-slate-600">
                          {t('common.unitPrice')}
                        </th>
                        <th className="px-3 py-2 text-right text-xs font-semibold text-slate-600">
                          {t('common.total')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {ret.items?.map(item => (
                        <tr key={item.id}>
                          <td className="px-3 py-2">
                            <div>
                              <div className="font-medium text-sm">{item.product_name}</div>
                              <div className="text-xs text-slate-500">{item.sku}</div>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-center text-sm">{item.quantity_returned}</td>
                          <td className="px-3 py-2 text-right text-sm">{item.unit_price.toFixed(2)}</td>
                          <td className="px-3 py-2 text-right text-sm font-semibold">
                            {item.line_total.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-700">{t('returns.totalReturned')}:</span>
                  <span className="font-semibold">{ret.subtotal_returned.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-blue-900 border-t border-blue-200 pt-2">
                  <span>{t('returns.refundAmount')}:</span>
                  <span>{ret.refund_amount.toFixed(2)}</span>
                </div>
              </div>

              {/* Original Sale Info */}
              {ret.sale && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <h4 className="font-semibold text-sm mb-2">{t('returns.originalSaleInfo')}</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-slate-600">{t('returns.invoice')}:</span>{' '}
                      <span className="font-mono">{ret.sale.invoice_number}</span>
                    </div>
                    <div>
                      <span className="text-slate-600">{t('common.date')}:</span>{' '}
                      <span>
                        {new Date(ret.sale.created_at).toLocaleDateString(i18n.language)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600">{t('common.amount')}:</span>{' '}
                      <span className="font-semibold">{ret.sale.total_amount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end gap-2">
              <Button variant="outline" onClick={onClose}>
                {t('common.close')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
