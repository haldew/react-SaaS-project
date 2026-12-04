import type { ReactElement } from 'react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntdApp, ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { setToken } from '@/kit/http/request'
import { resetDb } from '@/kit/http/mock/db'
import { server } from '@/test/msw/server'
import { createTestQueryClient } from '@/test/utils'
import { RequireAuth, RequireRole } from './guard'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
beforeEach(() => {
  resetDb()
  setToken(null)
})
afterEach(() => {
  server.resetHandlers()
  resetDb()
  setToken(null)
})
afterAll(() => server.close())

function renderGuarded(
  element: ReactElement,
  initialEntry: string,
): ReturnType<typeof createMemoryRouter> {
  const queryClient = createTestQueryClient()
  const router = createMemoryRouter(
    [
      { path: '/login', element: <div>登录页</div> },
      { path: '/employees', element },
      { path: '/admin-only', element },
    ],
    { initialEntries: [initialEntry] },
  )
  render(
    <ConfigProvider locale={zhCN}>
      <AntdApp>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </AntdApp>
    </ConfigProvider>,
  )
  return router
}

describe('路由守卫', () => {
  it('[AUTH-01] 无 token 时 RequireAuth 跳登录并带 redirect', async () => {
    const router = renderGuarded(
      <RequireAuth>
        <div>受保护页</div>
      </RequireAuth>,
      '/employees',
    )

    await waitFor(() => {
      expect(screen.getByText('登录页')).toBeInTheDocument()
    })
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toContain('redirect=')
  })

  it('[AUTH-02] RequireRole 拒绝 viewer 进入 admin 路由', async () => {
    setToken('mock-viewer-token')
    renderGuarded(
      <RequireRole roles={['admin']}>
        <div>仅管理员</div>
      </RequireRole>,
      '/admin-only',
    )

    expect(await screen.findByText('无权限')).toBeInTheDocument()
    expect(screen.queryByText('仅管理员')).not.toBeInTheDocument()
  })

  it('RequireRole 允许匹配角色进入', async () => {
    setToken('mock-admin-token')
    renderGuarded(
      <RequireRole roles={['admin']}>
        <div>仅管理员</div>
      </RequireRole>,
      '/admin-only',
    )

    expect(await screen.findByText('仅管理员')).toBeInTheDocument()
  })
})
