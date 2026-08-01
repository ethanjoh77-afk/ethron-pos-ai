import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { dashboardService } from '../api/dashboardService'

export function useDashboardSummary() {
  const businessId = useAuthStore((s) => s.business?.id)

  return useQuery({
    queryKey: ['dashboard_summary', businessId],
    queryFn: () => dashboardService.getSummary(businessId!),
    enabled: !!businessId,
    refetchInterval: 60_000, // keep KPIs reasonably fresh while the dashboard is open
  })
}