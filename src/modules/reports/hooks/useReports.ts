import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { reportsService } from '../api/reportsService'
import type { DateRange, ReportGroupBy } from '../api/reportsService'
import type { StockMovementType } from '@/types/database'

export function useSalesReport(range: DateRange, groupBy: ReportGroupBy) {
  const businessId = useAuthStore((s) => s.business?.id)
  return useQuery({
    queryKey: ['reports_sales', businessId, range.from, range.to, groupBy],
    queryFn: () => reportsService.getSalesReport(businessId!, range, groupBy),
    enabled: !!businessId,
  })
}

export function useProfitReport(range: DateRange, groupBy: ReportGroupBy) {
  const businessId = useAuthStore((s) => s.business?.id)
  return useQuery({
    queryKey: ['reports_profit', businessId, range.from, range.to, groupBy],
    queryFn: () => reportsService.getProfitReport(businessId!, range, groupBy),
    enabled: !!businessId,
  })
}

export function useProductPerformanceReport(range: DateRange) {
  const businessId = useAuthStore((s) => s.business?.id)
  return useQuery({
    queryKey: ['reports_products', businessId, range.from, range.to],
    queryFn: () => reportsService.getProductPerformance(businessId!, range),
    enabled: !!businessId,
  })
}

export function useStockMovementReport(range: DateRange, movementType?: StockMovementType) {
  const businessId = useAuthStore((s) => s.business?.id)
  return useQuery({
    queryKey: ['reports_stock_movements', businessId, range.from, range.to, movementType ?? 'all'],
    queryFn: () => reportsService.getStockMovements(businessId!, range, movementType),
    enabled: !!businessId,
  })
}