import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { customersService, type CustomerInput } from '../api/customersService'
import { toast } from '@/components/ui/toast'
import i18n from '@/i18n'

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
    mutationFn: (input: CustomerInput) => customersService.create(businessId!, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers', businessId] })
      toast(i18n.t('customers.toastAdded'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CustomerInput> }) => customersService.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers', businessId] })
      toast(i18n.t('customers.toastUpdated'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)
  return useMutation({
    mutationFn: (id: string) => customersService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers', businessId] })
      toast(i18n.t('customers.toastDeleted'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useCustomerPurchaseHistory(customerId: string | null) {
  return useQuery({
    queryKey: ['customer_purchase_history', customerId],
    queryFn: () => customersService.getPurchaseHistory(customerId!),
    enabled: !!customerId,
  })
}