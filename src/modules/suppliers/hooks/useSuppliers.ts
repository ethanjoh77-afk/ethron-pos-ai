import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { suppliersService, type SupplierInput } from '../api/suppliersService'
import { toast } from '@/components/ui/toast'
import i18n from '@/i18n'

export function useSuppliers() {
  const businessId = useAuthStore((s) => s.business?.id)
  return useQuery({
    queryKey: ['suppliers', businessId],
    queryFn: () => suppliersService.list(businessId!),
    enabled: !!businessId,
  })
}

export function useCreateSupplier() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)
  return useMutation({
    mutationFn: (input: SupplierInput) => suppliersService.create(businessId!, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers', businessId] })
      toast(i18n.t('suppliers.toastAdded'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useUpdateSupplier() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<SupplierInput> }) => suppliersService.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers', businessId] })
      toast(i18n.t('suppliers.toastUpdated'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)
  return useMutation({
    mutationFn: (id: string) => suppliersService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers', businessId] })
      toast(i18n.t('suppliers.toastDeleted'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useSupplierProducts(supplierId: string | null) {
  return useQuery({
    queryKey: ['supplier_products', supplierId],
    queryFn: () => suppliersService.getSuppliedProducts(supplierId!),
    enabled: !!supplierId,
  })
}
