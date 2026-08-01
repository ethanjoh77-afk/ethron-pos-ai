import { useState, useCallback } from 'react'
import { returnsService, type ReturnItemRequest } from '../api/returnsService'
import type { Return, ReturnWithItems, SaleWithItems } from '@/types/database'
import { useToast } from '@/components/ui/toast'

export interface UseReturnsState {
  returns: ReturnWithItems[]
  completedSales: SaleWithItems[]
  isLoading: boolean
  error: string | null
}

export const useReturns = (businessId: string | null) => {
  const [state, setState] = useState<UseReturnsState>({
    returns: [],
    completedSales: [],
    isLoading: false,
    error: null,
  })
  const { toast } = useToast()

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }))
  }, [])

  const loadReturns = useCallback(async () => {
    if (!businessId) return

    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }))
      const returns = await returnsService.listReturns(businessId)
      setState(prev => ({ ...prev, returns, isLoading: false }))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load returns'
      setState(prev => ({ ...prev, error: message, isLoading: false }))
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      })
    }
  }, [businessId, toast])

  const loadCompletedSales = useCallback(async () => {
    if (!businessId) return

    try {
      setState(prev => ({ ...prev, isLoading: true }))
      const sales = await returnsService.listCompletedSalesForReturn(businessId)
      setState(prev => ({ ...prev, completedSales: sales, isLoading: false }))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load sales'
      setState(prev => ({ ...prev, error: message, isLoading: false }))
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      })
    }
  }, [businessId, toast])

  const createReturn = useCallback(
    async (
      saleId: string,
      items: ReturnItemRequest[],
      reason: string
    ): Promise<Return | null> => {
      if (!businessId) return null

      try {
        setState(prev => ({ ...prev, isLoading: true, error: null }))
        const newReturn = await returnsService.createReturn(saleId, items, reason)
        
        // Reload both returns and sales
        const [returns, sales] = await Promise.all([
          returnsService.listReturns(businessId),
          returnsService.listCompletedSalesForReturn(businessId),
        ])
        
        setState(prev => ({ ...prev, returns, completedSales: sales, isLoading: false }))
        
        toast({
          title: 'Success',
          description: `Return ${newReturn.return_number} created successfully`,
        })
        
        return newReturn
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create return'
        setState(prev => ({ ...prev, error: message, isLoading: false }))
        toast({
          title: 'Error',
          description: message,
          variant: 'destructive',
        })
        return null
      }
    },
    [businessId, toast]
  )

  const getSaleDetails = useCallback(
    async (saleId: string): Promise<SaleWithItems | null> => {
      try {
        return await returnsService.getSaleDetails(saleId)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load sale details'
        setState(prev => ({ ...prev, error: message }))
        toast({
          title: 'Error',
          description: message,
          variant: 'destructive',
        })
        return null
      }
    },
    [toast]
  )

  return {
    returns: state.returns,
    completedSales: state.completedSales,
    isLoading: state.isLoading,
    error: state.error,
    clearError,
    loadReturns,
    loadCompletedSales,
    createReturn,
    getSaleDetails,
  }
}
