import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { settingsService, type BusinessUpdateInput, type CreateEmployeeInput } from '../api/settingsService'
import { toast } from '@/components/ui/toast'
import i18n from '@/i18n'

export function useTeamMembers() {
  const businessId = useAuthStore((s) => s.business?.id)

  return useQuery({
    queryKey: ['team_members', businessId],
    queryFn: () => settingsService.listTeamMembers(businessId!),
    enabled: !!businessId,
  })
}

export function useUpdateBusiness() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)
  const refreshProfile = useAuthStore((s) => s.refreshProfile)

  return useMutation({
    mutationFn: (input: BusinessUpdateInput) => settingsService.updateBusiness(businessId!, input),
    onSuccess: async () => {
      await refreshProfile()
      queryClient.invalidateQueries({ queryKey: ['team_members', businessId] })
      toast(i18n.t('settings.toastSaved'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}

export function useCreateEmployee() {
  const queryClient = useQueryClient()
  const businessId = useAuthStore((s) => s.business?.id)

  return useMutation({
    mutationFn: (input: CreateEmployeeInput) => settingsService.createEmployee(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team_members', businessId] })
      toast(i18n.t('settings.toastEmployeeAdded'))
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}