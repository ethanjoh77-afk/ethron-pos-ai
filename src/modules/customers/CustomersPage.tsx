import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Search, Pencil, Trash2, Users, History } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { useCustomers, useDeleteCustomer } from './hooks/useCustomers'
import { CustomerFormDialog } from './components/CustomerFormDialog'
import { CustomerHistoryDialog } from './components/CustomerHistoryDialog'
import type { Customer } from '@/types/database'
import type { CustomerWithStats } from './api/customersService'

export default function CustomersPage() {
  const { t } = useTranslation()
  const { data: customers = [], isLoading } = useCustomers()
  const deleteCustomer = useDeleteCustomer()

  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [deletingCustomer, setDeletingCustomer] = useState<CustomerWithStats | null>(null)
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null)

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      const q = search.toLowerCase()
      return !q || c.name.toLowerCase().includes(q) || (c.phone ?? '').includes(search) || (c.email ?? '').toLowerCase().includes(q)
    })
  }, [customers, search])

  function openCreateForm() {
    setEditingCustomer(null)
    setFormOpen(true)
  }

  function openEditForm(customer: Customer) {
    setEditingCustomer(customer)
    setFormOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold">{t('customers.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('customers.subtitle', { count: customers.length })}</p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus className="h-4 w-4" />
          {t('customers.addCustomer')}
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('customers.searchPlaceholder')}
          className="pl-10"
        />
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">{t('customers.loading')}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center px-6">
            <Users className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">{t('customers.noCustomersFound')}</p>
            <p className="text-xs text-muted-foreground mt-1">{t('customers.noCustomersHint')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">{t('customers.table.customer')}</th>
                  <th className="px-4 py-3 font-medium">{t('customers.table.contact')}</th>
                  <th className="px-4 py-3 font-medium text-right">{t('customers.table.purchases')}</th>
                  <th className="px-4 py-3 font-medium text-right">{t('customers.table.totalSpent')}</th>
                  <th className="px-4 py-3 font-medium">{t('customers.table.lastPurchase')}</th>
                  <th className="px-4 py-3 font-medium">{t('customers.table.status')}</th>
                  <th className="px-4 py-3 font-medium text-right">{t('customers.table.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {c.phone && <div>{c.phone}</div>}
                      {c.email && <div>{c.email}</div>}
                      {!c.phone && !c.email && '—'}
                    </td>
                    <td className="px-4 py-3 text-right">{c.totalOrders}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(c.totalSpent)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {c.lastPurchaseAt ? formatDateTime(c.lastPurchaseAt) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {c.is_active ? <Badge variant="success">{t('customers.active')}</Badge> : <Badge variant="muted">{t('customers.inactive')}</Badge>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setHistoryCustomer(c)} aria-label={t('customers.historyAria')}>
                          <History className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEditForm(c)} aria-label={t('customers.editAria')}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletingCustomer(c)}
                          aria-label={t('customers.deleteAria')}
                          className="hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CustomerFormDialog open={formOpen} onClose={() => setFormOpen(false)} customer={editingCustomer} />

      <CustomerHistoryDialog customer={historyCustomer} onClose={() => setHistoryCustomer(null)} />

      <ConfirmDialog
        open={!!deletingCustomer}
        onClose={() => setDeletingCustomer(null)}
        onConfirm={async () => {
          if (deletingCustomer) {
            await deleteCustomer.mutateAsync(deletingCustomer.id)
            setDeletingCustomer(null)
          }
        }}
        title={t('customers.deleteTitle')}
        description={t('customers.deleteConfirm', { name: deletingCustomer?.name })}
        confirmLabel={t('common.delete')}
        isLoading={deleteCustomer.isPending}
      />
    </div>
  )
}