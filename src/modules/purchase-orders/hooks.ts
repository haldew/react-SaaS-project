import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/kit/http/cache-keys'
import type { PurchaseOrderFilters } from '@/kit/http/contracts'
import type { PagedTableStatus } from '@/kit/ui/paged-table/PagedTable'
import { purchaseOrdersApi, type TransitionTarget } from './api'

/**
 * 采购单列表编排：查询、翻页占位、三态推导。
 * 本提交保持本地实现；与员工侧对齐后下一 commit 再抽 useListQuery（ADR 0003）。
 */
export function usePurchaseOrderList(filters: PurchaseOrderFilters) {
  const query = useQuery({
    queryKey: queryKeys.purchaseOrders.list(filters),
    queryFn: ({ signal }) => purchaseOrdersApi.list(filters, signal),
    placeholderData: keepPreviousData,
  })

  const rows = query.data?.items ?? []
  const status: PagedTableStatus = query.isPending
    ? 'loading'
    : query.isError
      ? 'error'
      : rows.length === 0
        ? 'empty'
        : 'success'

  return { query, rows, total: query.data?.total ?? 0, status }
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
