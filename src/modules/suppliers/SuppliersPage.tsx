import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Users2, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { formatCurrency } from '@/lib/utils'
import { useSuppliers, useDeleteSupplier } from './hooks/useSuppliers'
import { SupplierFormDialog } from './components/SupplierFormDialog'
import { SupplierProductsDialog } from './components/SupplierProductsDialog'
import type { Supplier } from '@/types/database'
import type { SupplierWithStats } from './api/suppliersService'

export default function SuppliersPage() {
  const { data: suppliers = [], isLoading } = useSuppliers()
  const deleteSupplier = useDeleteSupplier()

  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  const [deletingSupplier, setDeletingSupplier] = useState<SupplierWithStats | null>(null)
  const [productsSupplier, setProductsSupplier] = useState<Supplier | null>(null)

  const filtered = useMemo(() => {
    return suppliers.filter((s) => {
      const q = search.toLowerCase()
      return !q || s.name.toLowerCase().includes(q) || (s.phone ?? '').includes(search) || (s.email ?? '').toLowerCase().includes(q)
    })
  }, [suppliers, search])

  function openCreateForm() {
    setEditingSupplier(null)
    setFormOpen(true)
  }

  function openEditForm(supplier: Supplier) {
    setEditingSupplier(supplier)
    setFormOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold">Wasambazaji</h1>
          <p className="text-sm text-muted-foreground">{suppliers.length} wasambazaji wamesajiliwa</p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus className="h-4 w-4" />
          Ongeza Msambazaji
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
            <Users2 className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">Hakuna wasambazaji wanaolingana</p>
            <p className="text-xs text-muted-foreground mt-1">Jaribu kubadilisha utafutaji au ongeza msambazaji mpya.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Msambazaji</th>
                  <th className="px-4 py-3 font-medium">Mawasiliano</th>
                  <th className="px-4 py-3 font-medium text-right">Bidhaa</th>
                  <th className="px-4 py-3 font-medium text-right">Thamani ya Stock</th>
                  <th className="px-4 py-3 font-medium">Hali</th>
                  <th className="px-4 py-3 font-medium text-right">Vitendo</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <p className="font-medium">{s.name}</p>
                      {s.address && <p className="text-xs text-muted-foreground truncate max-w-[220px]">{s.address}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {s.phone && <div>{s.phone}</div>}
                      {s.email && <div>{s.email}</div>}
                      {!s.phone && !s.email && '—'}
                    </td>
                    <td className="px-4 py-3 text-right">{s.productCount}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(s.stockValue)}</td>
                    <td className="px-4 py-3">
                      {s.is_active ? <Badge variant="success">Hai</Badge> : <Badge variant="muted">Sio Hai</Badge>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setProductsSupplier(s)} aria-label="Bidhaa">
                          <Package className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEditForm(s)} aria-label="Hariri">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletingSupplier(s)}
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

      <SupplierFormDialog open={formOpen} onClose={() => setFormOpen(false)} supplier={editingSupplier} />

      <SupplierProductsDialog supplier={productsSupplier} onClose={() => setProductsSupplier(null)} />

      <ConfirmDialog
        open={!!deletingSupplier}
        onClose={() => setDeletingSupplier(null)}
        onConfirm={async () => {
          if (deletingSupplier) {
            await deleteSupplier.mutateAsync(deletingSupplier.id)
            setDeletingSupplier(null)
          }
        }}
        title="Futa Msambazaji"
        description={`Una uhakika unataka kufuta "${deletingSupplier?.name}"? Bidhaa ${deletingSupplier?.productCount ?? 0} zilizounganishwa naye hazitafutwa, zitabaki bila msambazaji.`}
        confirmLabel="Futa"
        isLoading={deleteSupplier.isPending}
      />
    </div>
  )
}
