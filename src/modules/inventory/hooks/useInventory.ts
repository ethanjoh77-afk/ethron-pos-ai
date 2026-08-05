import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { inventoryService, type StockMovementInput } from '../api/inventoryService'
import { toast } from '@/components/ui/toast'
import i18n from '@/i18n'

export function useStockMovements(productId?: string) {
  const businessId = useAuthStore((s) => s.business?.id)

  return useQuery({
    queryKey: ['stock_movements', businessId, productId],
    queryFn: () => inventoryService.getMovements(businessId!, productId),
    enabled: !!businessId,
  })
}

export function useRecordStockMovement() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: (input: StockMovementInput) => inventoryService.recordMovement(businessId!, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock_movements', businessId] })
      queryClient.invalidateQueries({ queryKey: ['products', businessId] })
      queryClient.invalidateQueries({ queryKey: ['dashboard_summary', businessId] })
      toast(i18n.t('inventory.toastUpdated'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}