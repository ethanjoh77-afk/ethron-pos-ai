import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { productsService, categoriesService, type ProductInput } from '../api/productsService'
import { toast } from '@/components/ui/toast'
import i18n from '@/i18n'

export function useProducts() {
  const businessId = useAuthStore((s) => s.business?.id)

  return useQuery({
    queryKey: ['products', businessId],
    queryFn: () => productsService.list(businessId!),
    enabled: !!businessId,
  })
}

export function useCategories() {
  const businessId = useAuthStore((s) => s.business?.id)

  return useQuery({
    queryKey: ['categories', businessId],
    queryFn: () => categoriesService.list(businessId!),
    enabled: !!businessId,
  })
}

export function useCreateCategory() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: ({ name, skuPrefix, color }: { name: string; skuPrefix: string; color?: string }) =>
      categoriesService.create(businessId!, name, skuPrefix, color),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', businessId] })
      queryClient.invalidateQueries({ queryKey: ['dashboard_summary', businessId] })
      toast(i18n.t('products.toastCategoryAdded'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: (input: ProductInput & { sku: string; opening_stock: number }) =>
      productsService.create(businessId!, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', businessId] })
      queryClient.invalidateQueries({ queryKey: ['dashboard_summary', businessId] })
      toast(i18n.t('products.toastProductAdded'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useUpdateProduct() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ProductInput> }) => productsService.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', businessId] })
      queryClient.invalidateQueries({ queryKey: ['dashboard_summary', businessId] })
      toast(i18n.t('products.toastProductUpdated'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: (id: string) => productsService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', businessId] })
      queryClient.invalidateQueries({ queryKey: ['dashboard_summary', businessId] })
      toast(i18n.t('products.toastProductDeleted'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}