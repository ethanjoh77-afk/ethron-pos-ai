import { useMemo, useState } from 'react'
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
          <h1 className="text-lg font-semibold">Wateja</h1>
          <p className="text-sm text-muted-foreground">{customers.length} wateja wamesajiliwa</p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus className="h-4 w-4" />
          Ongeza Mteja
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tafuta kwa jina, simu, au barua pepe..."
          className="pl-10"
        />
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">Inapakia...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center px-6">
            <Users className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">Hakuna wateja wanaolingana</p>
            <p className="text-xs text-muted-foreground mt-1">Jaribu kubadilisha utafutaji au ongeza mteja mpya.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Mteja</th>
                  <th className="px-4 py-3 font-medium">Mawasiliano</th>
                  <th className="px-4 py-3 font-medium text-right">Manunuzi</th>
                  <th className="px-4 py-3 font-medium text-right">Jumla Matumizi</th>
                  <th className="px-4 py-3 font-medium">Manunuzi ya Mwisho</th>
                  <th className="px-4 py-3 font-medium">Hali</th>
                  <th className="px-4 py-3 font-medium text-right">Vitendo</th>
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
                      {c.is_active ? <Badge variant="success">Hai</Badge> : <Badge variant="muted">Sio Hai</Badge>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setHistoryCustomer(c)} aria-label="Historia">
                          <History className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEditForm(c)} aria-label="Hariri">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletingCustomer(c)}
                          aria-label="Futa"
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
        title="Futa Mteja"
        description={`Una uhakika unataka kufuta "${deletingCustomer?.name}"? Mauzo yake ya awali hayatafutwa, yataonekana bila mteja.`}
        confirmLabel="Futa"
        isLoading={deleteCustomer.isPending}
      />
    </div>
  )
}