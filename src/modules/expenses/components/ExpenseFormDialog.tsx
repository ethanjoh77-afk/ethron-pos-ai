import { useEffect, useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useCreateExpense, useUpdateExpense } from '../hooks/useExpenses'
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS } from '../constants'
import type { Expense, ExpenseCategory } from '@/types/database'

interface ExpenseFormDialogProps {
  open: boolean
  onClose: () => void
  expense?: Expense | null
}

function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const emptyForm = {
  category: 'other' as ExpenseCategory,
  title: '',
  amount: '',
  expense_date: todayISO(),
  notes: '',
}

export function ExpenseFormDialog({ open, onClose, expense }: ExpenseFormDialogProps) {
  const isEditing = !!expense
  const createExpense = useCreateExpense()
  const updateExpense = useUpdateExpense()

  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (!open) return
    if (expense) {
      setForm({
        category: expense.category,
        title: expense.title,
        amount: String(expense.amount),
        expense_date: expense.expense_date,
        notes: expense.notes ?? '',
      })
    } else {
      setForm(emptyForm)
    }
  }, [open, expense])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const amount = parseFloat(form.amount)
    if (isNaN(amount) || amount <= 0) return

    const input = {
      category: form.category,
      title: form.title.trim(),
      amount,
      expense_date: form.expense_date,
      notes: form.notes.trim() || null,
    }

    if (isEditing && expense) {
      await updateExpense.mutateAsync({ id: expense.id, input })
    } else {
      await createExpense.mutateAsync(input)
    }
    onClose()
  }

  const isSaving = createExpense.isPending || updateExpense.isPending

  return (
    <Dialog open={open} onClose={onClose} title={isEditing ? 'Hariri Gharama' : 'Ongeza Gharama'} size="sm">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <Label>Kichwa cha Gharama *</Label>
          <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="mfano: Kodi ya Aprili" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Aina *</Label>
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ExpenseCategory })}>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{EXPENSE_CATEGORY_LABELS[c]}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Kiasi (TZS) *</Label>
            <Input type="number" min="0.01" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </div>
        </div>
        <div>
          <Label>Tarehe *</Label>
          <Input type="date" required value={form.expense_date} onChange={(e) => setForm({ ...form, expense_date: e.target.value })} />
        </div>
        <div>
          <Label>Maelezo (hiari)</Label>
          <Textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Maelezo zaidi..." />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>Ghairi</Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {isEditing ? 'Hifadhi Mabadiliko' : 'Ongeza Gharama'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
