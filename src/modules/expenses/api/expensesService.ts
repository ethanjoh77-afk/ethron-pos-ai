import { supabase } from '@/lib/supabase'
import type { Expense, ExpenseCategory } from '@/types/database'
import type { DateRange } from '@/modules/reports/api/reportsService'

export interface ExpenseInput {
  category: ExpenseCategory
  title: string
  amount: number
  expense_date: string // yyyy-mm-dd
  notes?: string | null
}

export const expensesService = {
  async list(businessId: string, range: DateRange): Promise<Expense[]> {
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('business_id', businessId)
      .gte('expense_date', range.from)
      .lte('expense_date', range.to)
      .order('expense_date', { ascending: false })

    if (error) throw error
    return (data as unknown as Expense[]) ?? []
  },

  async create(businessId: string, input: ExpenseInput): Promise<Expense> {
    const { data, error } = await supabase
      .from('expenses')
      .insert({ ...input, business_id: businessId } as never)
      .select('*')
      .single()
    if (error) throw error
    return data as unknown as Expense
  },

  async update(id: string, input: Partial<ExpenseInput>): Promise<Expense> {
    const { data, error } = await supabase
      .from('expenses')
      .update(input as never)
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw error
    return data as unknown as Expense
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('expenses').delete().eq('id', id)
    if (error) throw error
  },
}
