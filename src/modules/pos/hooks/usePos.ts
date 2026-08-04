import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { customersService, salesService } from '../api/posService'
import { useCartStore, type CartLine } from '../store/cartStore'
import type { PaymentMethod, SaleStatus } from '@/types/database'
import { toast } from '@/components/ui/toast'

export function useCustomers() {
  const businessId = useAuthStore((s) => s.business?.id)

  return useQuery({
    queryKey: ['customers', businessId],
    queryFn: () => customersService.list(businessId!),
    enabled: !!businessId,
  })
}

export function useCreateCustomer() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: ({ name, phone }: { name: string; phone?: string }) =>
      customersService.create(businessId!, name, phone),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers', businessId] })
      toast('Mteja ameongezwa')
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useCompleteSale() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: (params: {
      lines: CartLine[]
      customerId: string | null
      discountAmount: number
      paymentMethod: PaymentMethod
      notes: string
      status?: SaleStatus
    }) => salesService.completeSale(params),
    onSuccess: (sale) => {
      queryClient.invalidateQueries({ queryKey: ['products', businessId] })
      queryClient.invalidateQueries({ queryKey: ['stock_movements', businessId] })
      queryClient.invalidateQueries({ queryKey: ['held_sales', businessId] })
      queryClient.invalidateQueries({ queryKey: ['dashboard_summary', businessId] })
      toast(sale.status === 'held' ? 'Mauzo yamesimamishwa (Hold)' : 'Mauzo yamekamilika')
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useHeldSales() {
  const businessId = useAuthStore((s) => s.business?.id)

  return useQuery({
    queryKey: ['held_sales', businessId],
    queryFn: () => salesService.listHeldSales(businessId!),
    enabled: !!businessId,
  })
}

export function useCompleteHeldSale() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: ({ saleId, paymentMethod }: { saleId: string; paymentMethod: PaymentMethod }) =>
      salesService.completeHeldSale(saleId, paymentMethod),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', businessId] })
      queryClient.invalidateQueries({ queryKey: ['held_sales', businessId] })
      queryClient.invalidateQueries({ queryKey: ['dashboard_summary', businessId] })
      toast('Mauzo yamekamilika')
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useCancelHeldSale() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: (saleId: string) => salesService.cancelHeldSale(saleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['held_sales', businessId] })
      toast('Mauzo yaliyosimamishwa yamefutwa')
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

// Convenience re-export so components only import from one place
export { useCartStore }