import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { canWriteEmployees, canWritePurchaseOrders } from '@/kit/http/contracts'
import { getToken, setToken } from '@/kit/http/request'
import { queryKeys } from '@/kit/http/cache-keys'
import { authApi } from './api'

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: authApi.me,
    enabled: Boolean(getToken()),
    retry: false,
    staleTime: 5 * 60_000,
  })
}

/** 员工写入口：仅 admin；buyer/viewer 不渲染按钮（非 disabled）。 */
export function useCanWriteEmployees(): boolean {
  const { data } = useCurrentUser()
  return canWriteEmployees(data?.user.role)
}

/** 采购单写入口：admin + buyer；viewer 不渲染。 */
export function useCanWritePurchaseOrders(): boolean {
  const { data } = useCurrentUser()
  return canWritePurchaseOrders(data?.user.role)
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authApi.login(email, password),
    onSuccess: (data) => {
      setToken(data.token)
      queryClient.setQueryData(queryKeys.auth.me, { user: data.user })
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: () => authApi.logout().catch(() => undefined),
    onSettled: () => {
      setToken(null)
      queryClient.clear()
      void navigate('/login', { replace: true })
    },
  })
}
