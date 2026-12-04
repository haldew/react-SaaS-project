import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntdApp, ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { getToken, setToken } from '@/kit/http/request'
import { resetDb } from '@/kit/http/mock/db'
import { server } from '@/test/msw/server'
import { createTestQueryClient, renderWithProviders } from '@/test/utils'
import LoginPage from './index'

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

describe('登录页', () => {
  it('空表单提交时用 Zod 文案定位字段', async () => {
    renderWithProviders(<LoginPage />, { route: '/login' })

    await userEvent.clear(screen.getByLabelText(/邮箱/))
    await userEvent.clear(screen.getByLabelText(/密码/))
    await userEvent.click(screen.getByRole('button', { name: /登\s*录/ }))

    expect(await screen.findByText('请输入邮箱')).toBeInTheDocument()
    expect(screen.getByText('请输入密码')).toBeInTheDocument()
  })

  it('提供运营负责人、采购员与审计只读一键入口，并预填演示账号', () => {
    renderWithProviders(<LoginPage />, { route: '/login' })

    expect(screen.getByRole('button', { name: '运营负责人' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '采购员' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '审计只读' })).toBeInTheDocument()
    expect(screen.getByLabelText(/邮箱/)).toHaveValue('ops.lead@acme-erp.test')
    expect(screen.getByLabelText(/密码/)).toHaveValue('Lead#Ops9x')
  })

  it('[AUTH-01] 登录成功后回到 redirect 地址并写入 token', async () => {
    const queryClient = createTestQueryClient()
    const router = createMemoryRouter(
      [
        { path: '/login', element: <LoginPage /> },
        { path: '/purchase-orders', element: <div>采购单落地页</div> },
      ],
      { initialEntries: ['/login?redirect=%2Fpurchase-orders'] },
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

    await userEvent.click(screen.getByRole('button', { name: '运营负责人' }))

    await waitFor(() => {
      expect(screen.getByText('采购单落地页')).toBeInTheDocument()
    })
    expect(getToken()).toBe('mock-admin-token')
    expect(router.state.location.pathname).toBe('/purchase-orders')
  })
})
