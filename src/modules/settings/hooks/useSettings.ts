import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { settingsService, type BusinessUpdateInput } from '../api/settingsService'
import { toast } from '@/components/ui/toast'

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
      await refreshProfile() // re-syncs authStore.business used across the whole app (POS tax, receipts, etc.)
      queryClient.invalidateQueries({ queryKey: ['team_members', businessId] })
      toast('Mipangilio imehifadhiwa')
    },
    onError: (err: Error) => toast(err.message, 'error'),
  })
}