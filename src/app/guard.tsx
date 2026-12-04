import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Button, Result, Spin } from 'antd'
import { getToken } from '@/kit/http/request'
import type { Role } from '@/kit/http/contracts'
import { useCurrentUser } from '@/modules/auth/hooks'

function loginPath(location: { pathname: string; search: string }): string {
  const redirect = encodeURIComponent(`${location.pathname}${location.search}`)
  return `/login?redirect=${redirect}`
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const location = useLocation()
  const { isPending, isError } = useCurrentUser()

  if (!getToken() || isError) {
    return <Navigate to={loginPath(location)} replace />
  }
  if (isPending) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Spin />
      </div>
    )
  }
  return <>{children}</>
}

/**
 * 角色守卫：当前无独立写路由（写操作走列表 Drawer），
 * 预留给后续仅 admin 可进的页面。
 */
export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const location = useLocation()
  const { data, isPending, isError } = useCurrentUser()

  if (!getToken() || isError) {
    return <Navigate to={loginPath(location)} replace />
  }
  if (isPending) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Spin />
      </div>
    )
  }
  if (!data || !roles.includes(data.user.role)) {
    return (
      <Result
        status="403"
        title="无权限"
        subTitle="当前角色无法访问该页面"
        extra={
          <Button type="primary">
            <Link to="/employees">返回员工</Link>
          </Button>
        }
      />
    )
  }
  return <>{children}</>
}
