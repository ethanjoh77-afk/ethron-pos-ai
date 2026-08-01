import type { ExpenseCategory } from '@/types/database'

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  rent: 'Kodi ya Jengo',
  utilities: 'Umeme/Maji',
  salaries: 'Mishahara',
  transport: 'Usafiri',
  supplies: 'Vifaa',
  maintenance: 'Matengenezo',
  marketing: 'Matangazo',
  taxes: 'Kodi ya Serikali',
  other: 'Mengineyo',
}

export const EXPENSE_CATEGORIES = Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseCategory[]
