import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/kit/http/cache-keys'
import type { PurchaseOrderFilters } from '@/kit/http/contracts'
import { useListQuery } from '@/kit/lib/use-list-query'
import { purchaseOrdersApi, type TransitionTarget } from './api'

/** 采购单列表：委托共享 useListQuery（ADR 0003）。 */
export function usePurchaseOrderList(filters: PurchaseOrderFilters) {
  return useListQuery({
    queryKey: queryKeys.purchaseOrders.list(filters),
    queryFn: ({ signal }) => purchaseOrdersApi.list(filters, signal),
  })
}

export function usePurchaseOrderMutations() {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['purchase-orders'] })

  const create = useMutation({ mutationFn: purchaseOrdersApi.create, onSuccess: invalidate })
  const update = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: Parameters<typeof purchaseOrdersApi.update>[1]
    }) => purchaseOrdersApi.update(id, input),
    onSuccess: invalidate,
  })
  const remove = useMutation({ mutationFn: purchaseOrdersApi.remove, onSuccess: invalidate })
  const transition = useMutation({
    mutationFn: ({ id, to }: { id: string; to: TransitionTarget }) =>
      purchaseOrdersApi.transition(id, to),
    onSuccess: invalidate,
  })

  return { create, update, remove, transition }
}
