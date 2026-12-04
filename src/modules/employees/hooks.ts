import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/kit/http/cache-keys'
import type { EmployeeFilters } from '@/kit/http/contracts'
import type { PagedTableStatus } from '@/kit/ui/paged-table/PagedTable'
import { employeesApi } from './api'

/**
 * 员工列表编排：查询、翻页占位、三态推导。
 * 暂不抽到 shared（等采购单第二调用点后再抽 useListQuery，见 ADR 0003）。
 */
export function useEmployeeList(filters: EmployeeFilters) {
  const query = useQuery({
    queryKey: queryKeys.employees.list(filters),
    queryFn: ({ signal }) => employeesApi.list(filters, signal),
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

export function useEmployee(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.employees.detail(id ?? ''),
    queryFn: () => employeesApi.get(id as string),
    enabled: Boolean(id),
  })
}

export function useEmployeeMutations() {
  const queryClient = useQueryClient()
  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['employees'] }),
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
    ])
  }

  const create = useMutation({ mutationFn: employeesApi.create, onSuccess: invalidate })
  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Parameters<typeof employeesApi.update>[1] }) =>
      employeesApi.update(id, input),
    onSuccess: invalidate,
  })
  const remove = useMutation({ mutationFn: employeesApi.remove, onSuccess: invalidate })

  return { create, update, remove }
}
