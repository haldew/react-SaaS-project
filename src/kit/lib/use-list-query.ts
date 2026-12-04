import {
  keepPreviousData,
  useQuery,
  type QueryKey,
  type UseQueryResult,
} from '@tanstack/react-query'
import type { PagedTableStatus } from '@/kit/ui/paged-table/PagedTable'

export type ResourceListPage<T> = {
  items: T[]
  total: number
}

export type UseResourceListOptions<TItem> = {
  queryKey: QueryKey
  queryFn: (ctx: { signal: AbortSignal }) => Promise<ResourceListPage<TItem>>
}

export type UseResourceListResult<TItem> = {
  query: UseQueryResult<ResourceListPage<TItem>>
  rows: TItem[]
  total: number
  status: PagedTableStatus
}

/**
 * 资源列表编排：查询、翻页占位、三态推导。
 * 员工 / 采购单第二调用点后抽取（ADR 0003）。
 */
export function useListQuery<TItem>({
  queryKey,
  queryFn,
}: UseResourceListOptions<TItem>): UseResourceListResult<TItem> {
  const query = useQuery({
    queryKey,
    queryFn,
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
