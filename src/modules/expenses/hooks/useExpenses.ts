import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { expensesService, type ExpenseInput } from '../api/expensesService'
import { toast } from '@/components/ui/toast'
import i18n from '@/i18n'
import type { DateRange } from '@/modules/reports/api/reportsService'

export function useExpenses(range: DateRange) {
  const businessId = useAuthStore((s) => s.business?.id)
  return useQuery({
    queryKey: ['expenses', businessId, range.from, range.to],
    queryFn: () => expensesService.list(businessId!, range),
    enabled: !!businessId,
  })
}

export function useCreateExpense() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)
  return useMutation({
    mutationFn: (input: ExpenseInput) => expensesService.create(businessId!, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses', businessId] })
      toast(i18n.t('expenses.toastAdded'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useUpdateExpense() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ExpenseInput> }) => expensesService.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses', businessId] })
      toast(i18n.t('expenses.toastUpdated'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useDeleteExpense() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)
  return useMutation({
    mutationFn: (id: string) => expensesService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses', businessId] })
      toast(i18n.t('expenses.toastDeleted'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}
