import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Minus, Plus, Trash2, ShoppingCart, User, PauseCircle, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '../store/cartStore'
import { useCompleteSale, useCustomers } from '../hooks/usePos'
import { CustomerSelectDialog } from './CustomerSelectDialog'
import { ReceiptDialog } from './ReceiptDialog'
import type { PaymentMethod } from '@/types/database'
import { salesService } from '../api/posService'

export function CartPanel() {
  const { t } = useTranslation()
  const business = useAuthStore((s) => s.business)
  const { data: customers = [] } = useCustomers()

  const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
    { value: 'cash', label: t('pos.cash') },
    { value: 'card', label: t('pos.card') },
    { value: 'mobile_money', label: t('pos.mobileMoney') },
    { value: 'bank', label: t('pos.bank') },
    { value: 'mixed', label: t('pos.mixed') },
  ]

  const lines = useCartStore((s) => s.lines)
  const discountAmount = useCartStore((s) => s.discountAmount)
  const paymentMethod = useCartStore((s) => s.paymentMethod)
  const customerId = useCartStore((s) => s.customerId)
  const notes = useCartStore((s) => s.notes)
  const subtotal = useCartStore((s) => s.subtotal())

  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeLine = useCartStore((s) => s.removeLine)
  const setDiscount = useCartStore((s) => s.setDiscount)
  const setPaymentMethod = useCartStore((s) => s.setPaymentMethod)
  const setCustomerId = useCartStore((s) => s.setCustomerId)
  const setNotes = useCartStore((s) => s.setNotes)
  const clearCart = useCartStore((s) => s.clear)

  const completeSale = useCompleteSale()

  const [customerDialogOpen, setCustomerDialogOpen] = useState(false)
  const [receiptSale, setReceiptSale] = useState<Awaited<ReturnType<typeof salesService.getReceipt>> | null>(null)

  const taxRate = business?.tax_rate ?? 0
  const taxableAmount = Math.max(subtotal - discountAmount, 0)
  const taxAmount = Math.round(taxableAmount * (taxRate / 100) * 100) / 100
  const total = taxableAmount + taxAmount

  const selectedCustomer = customers.find((c) => c.id === customerId)

  async function handleCheckout(status: 'completed' | 'held') {
    if (lines.length === 0) return

    const sale = await completeSale.mutateAsync({
      lines,
      customerId,
      discountAmount,
      paymentMethod,
      notes,
      status,
    })

    if (status === 'completed') {
      const fullReceipt = await salesService.getReceipt(sale.id)
      setReceiptSale(fullReceipt)
    }

    clearCart()
  }

  return (
    <div className="glass-card flex flex-col h-full p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <ShoppingCart className="h-4 w-4" />
          {t('pos.cartTitle', { count: lines.length })}
        </h2>
        {lines.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-muted-foreground hover:text-danger flex items-center gap-1"
          >
            <XCircle className="h-3.5 w-3.5" />
            {t('pos.clearAll')}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 min-h-[100px]">
        {lines.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground py-10">
            <ShoppingCart className="h-8 w-8 mb-2" />
            <p className="text-sm">{t('pos.emptyCartHint')}</p>
          </div>
        ) : (
          lines.map((line) => (
            <div key={line.productId} className="flex items-center gap-2 p-2 rounded-xl bg-muted/40">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{line.name}</p>
                <p className="text-xs text-muted-foreground">{formatCurrency(line.unitPrice)}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateQuantity(line.productId, line.quantity - 1)}
                  className="h-6 w-6 rounded-md border border-border flex items-center justify-center hover:bg-muted"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="text-sm w-6 text-center">{line.quantity}</span>
                <button
                  onClick={() => updateQuantity(line.productId, line.quantity + 1)}
                  disabled={line.quantity >= line.availableStock}
                  className="h-6 w-6 rounded-md border border-border flex items-center justify-center hover:bg-muted disabled:opacity-40"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
              <span className="text-sm font-medium w-16 text-right">
                {formatCurrency(line.unitPrice * line.quantity)}
              </span>
              <button
                onClick={() => removeLine(line.productId)}
                className="text-muted-foreground hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-border mt-3 pt-3 space-y-3">
        <button
          onClick={() => setCustomerDialogOpen(true)}
          className="w-full flex items-center gap-2 text-sm px-3 py-2 rounded-xl border border-border hover:bg-muted transition"
        >
          <User className="h-3.5 w-3.5 text-muted-foreground" />
          {selectedCustomer ? selectedCustomer.name : t('pos.walkInLabel')}
        </button>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">{t('pos.discountInputLabel')}</label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={discountAmount || ''}
              onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
              placeholder="0"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">{t('pos.paymentLabel')}</label>
            <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
              {PAYMENT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <Textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('pos.notesPlaceholder')}
        />

        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>{t('pos.subtotal')}</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>{t('pos.discount')}</span>
              <span>-{formatCurrency(discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-muted-foreground">
            <span>{t('pos.taxWithRate', { rate: taxRate })}</span>
            <span>{formatCurrency(taxAmount)}</span>
          </div>
          <div className="flex justify-between font-semibold text-base border-t border-border pt-1.5">
            <span>{t('pos.grandTotal')}</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => handleCheckout('held')}
            disabled={lines.length === 0 || completeSale.isPending}
          >
            <PauseCircle className="h-4 w-4" />
            {t('pos.hold')}
          </Button>
          <Button
            className="flex-[2]"
            onClick={() => handleCheckout('completed')}
            disabled={lines.length === 0 || completeSale.isPending}
          >
            {t('pos.completeSale')}
          </Button>
        </div>
      </div>

      <CustomerSelectDialog
        open={customerDialogOpen}
        onClose={() => setCustomerDialogOpen(false)}
        onSelect={setCustomerId}
      />

      <ReceiptDialog
        sale={receiptSale}
        onClose={() => setReceiptSale(null)}
        onNewSale={() => setReceiptSale(null)}
      />
    </div>
  )
}