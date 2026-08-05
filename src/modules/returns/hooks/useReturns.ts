import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { returnsService, type ReturnItemRequest } from '../api/returnsService'
import { toast } from '@/components/ui/toast'
import i18n from '@/i18n'

export function useCompletedSales() {
  const businessId = useAuthStore((s) => s.business?.id)

  return useQuery({
    queryKey: ['completed_sales_for_return', businessId],
    queryFn: () => returnsService.listCompletedSales(businessId!),
    enabled: !!businessId,
  })
}

export function useAlreadyReturnedMap(saleId: string | null) {
  return useQuery({
    queryKey: ['already_returned_map', saleId],
    queryFn: () => returnsService.getAlreadyReturnedMap(saleId!),
    enabled: !!saleId,
  })
}

export function useReturnsList() {
  const businessId = useAuthStore((s) => s.business?.id)

  return useQuery({
    queryKey: ['returns', businessId],
    queryFn: () => returnsService.list(businessId!),
    enabled: !!businessId,
  })
}

export function useCreateReturn() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: ({ saleId, items, reason }: { saleId: string; items: ReturnItemRequest[]; reason: string }) =>
      returnsService.createReturn(saleId, items, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['returns', businessId] })
      queryClient.invalidateQueries({ queryKey: ['products', businessId] })
      queryClient.invalidateQueries({ queryKey: ['stock_movements', businessId] })
      queryClient.invalidateQueries({ queryKey: ['already_returned_map'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard_summary', businessId] })
      toast(i18n.t('returns.toastCompleted'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}