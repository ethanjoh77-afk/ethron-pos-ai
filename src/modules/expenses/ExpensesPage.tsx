import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Receipt } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { formatCurrency, formatDate } from '@/lib/utils'
import { DateRangeFilter, getPresetRange } from '@/modules/reports/components/DateRangeFilter'
import type { DateRange } from '@/modules/reports/api/reportsService'
import { useExpenses, useDeleteExpense } from './hooks/useExpenses'
import { ExpenseFormDialog } from './components/ExpenseFormDialog'
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS } from './constants'
import type { Expense, ExpenseCategory } from '@/types/database'

export default function ExpensesPage() {
  const [range, setRange] = useState<DateRange>(() => getPresetRange('month'))
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | 'all'>('all')
  const { data: expenses = [], isLoading } = useExpenses(range)
  const deleteExpense = useDeleteExpense()

  const [formOpen, setFormOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null)

  const filtered = useMemo(
    () => (categoryFilter === 'all' ? expenses : expenses.filter((e) => e.category === categoryFilter)),
    [expenses, categoryFilter]
  )

  const total = filtered.reduce((sum, e) => sum + e.amount, 0)

  const byCategory = useMemo(() => {
    const map = new Map<ExpenseCategory, number>()
    for (const e of expenses) {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amount)
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1])
  }, [expenses])

  function openCreateForm() {
    setEditingExpense(null)
    setFormOpen(true)
  }

  function openEditForm(expense: Expense) {
    setEditingExpense(expense)
    setFormOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold">Matumizi</h1>
          <p className="text-sm text-muted-foreground">Jumla ya gharama: {formatCurrency(total)}</p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus className="h-4 w-4" />
          Ongeza Gharama
        </Button>
      </div>

      {byCategory.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {byCategory.map(([cat, amount]) => (
            <div key={cat} className="glass-card px-3.5 py-2 text-xs">
              <p className="text-muted-foreground">{EXPENSE_CATEGORY_LABELS[cat]}</p>
              <p className="font-semibold text-sm">{formatCurrency(amount)}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-end gap-3 justify-between">
        <DateRangeFilter range={range} onChange={setRange} />
        <div className="w-48">
          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as ExpenseCategory | 'all')}>
            <option value="all">Aina Zote</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{EXPENSE_CATEGORY_LABELS[c]}</option>
            ))}
          </Select>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">Inapakia...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center px-6">
            <Receipt className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">Hakuna gharama kwenye kipindi hiki</p>
            <p className="text-xs text-muted-foreground mt-1">Jaribu kubadilisha kipindi/aina, au ongeza gharama mpya.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Tarehe</th>
                  <th className="px-4 py-3 font-medium">Kichwa</th>
                  <th className="px-4 py-3 font-medium">Aina</th>
                  <th className="px-4 py-3 font-medium text-right">Kiasi</th>
                  <th className="px-4 py-3 font-medium text-right">Vitendo</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(e.expense_date)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{e.title}</p>
                      {e.notes && <p className="text-xs text-muted-foreground truncate max-w-[260px]">{e.notes}</p>}
                    </td>
                    <td className="px-4 py-3"><Badge variant="muted">{EXPENSE_CATEGORY_LABELS[e.category]}</Badge></td>
                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(e.amount)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEditForm(e)} aria-label="Hariri">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeletingExpense(e)} aria-label="Futa" className="hover:text-danger">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-semibold">
                  <td className="px-4 py-3" colSpan={3}>Jumla</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(total)}</td>
                  <td className="px-4 py-3" />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <ExpenseFormDialog open={formOpen} onClose={() => setFormOpen(false)} expense={editingExpense} />

      <ConfirmDialog
        open={!!deletingExpense}
        onClose={() => setDeletingExpense(null)}
        onConfirm={async () => {
          if (deletingExpense) {
            await deleteExpense.mutateAsync(deletingExpense.id)
            setDeletingExpense(null)
          }
        }}
        title="Futa Gharama"
        description={`Una uhakika unataka kufuta "${deletingExpense?.title}"?`}
        confirmLabel="Futa"
        isLoading={deleteExpense.isPending}
      />
    </div>
  )
}
