import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { purchasesService, type RecordPurchaseInput } from '../api/purchasesService'
import { toast } from '@/components/ui/toast'

export function usePurchaseBatches() {
  const businessId = useAuthStore((s) => s.business?.id)
  return useQuery({
    queryKey: ['purchase_batches', businessId],
    queryFn: () => purchasesService.listPurchaseBatches(businessId!),
    enabled: !!businessId,
  })
}

export function useRecordPurchase() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)
  return useMutation({
    mutationFn: (input: RecordPurchaseInput) => purchasesService.recordPurchase(businessId!, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase_batches', businessId] })
      queryClient.invalidateQueries({ queryKey: ['products', businessId] })
      queryClient.invalidateQueries({ queryKey: ['stock_movements', businessId] })
      queryClient.invalidateQueries({ queryKey: ['suppliers', businessId] })
      queryClient.invalidateQueries({ queryKey: ['dashboard_summary', businessId] })
      toast('Manunuzi yamerekodiwa na stock imesasishwa')
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}