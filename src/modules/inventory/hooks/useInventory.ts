import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { inventoryService } from '../api/inventoryService'
import type { StockMovementType } from '@/types/database'
import { toast } from '@/components/ui/toast'

export function useStockMovements() {
  const businessId = useAuthStore((s) => s.business?.id)

  return useQuery({
    queryKey: ['stock_movements', businessId],
    queryFn: () => inventoryService.listMovements(businessId!),
    enabled: !!businessId,
  })
}

export function useRecordStockMovement() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: (params: {
      productId: string
      movementType: StockMovementType
      quantity: number
      reason?: string
      reference?: string
    }) => inventoryService.recordMovement(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock_movements', businessId] })
      queryClient.invalidateQueries({ queryKey: ['products', businessId] })
      toast('Stock imesasishwa')
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}
