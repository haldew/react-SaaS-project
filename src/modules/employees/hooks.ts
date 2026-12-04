import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/kit/http/cache-keys'
import type { EmployeeFilters } from '@/kit/http/contracts'
import { useListQuery } from '@/kit/lib/use-list-query'
import { employeesApi } from './api'

/** 员工列表：委托共享 useListQuery（ADR 0003）。 */
export function useEmployeeList(filters: EmployeeFilters) {
  return useListQuery({
    queryKey: queryKeys.employees.list(filters),
    queryFn: ({ signal }) => employeesApi.list(filters, signal),
  })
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
