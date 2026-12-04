import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { setToken } from '@/kit/http/request'
import { resetDb } from '@/kit/http/mock/db'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/utils'
import PurchaseOrdersPage from './index'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
beforeEach(() => {
  resetDb()
  setToken('mock-admin-token')
})
afterEach(() => {
  server.resetHandlers()
  resetDb()
  setToken(null)
})
afterAll(() => server.close())

describe('采购单占位页', () => {
  it('管理员看到写入口与流转入口', async () => {
    renderWithProviders(<PurchaseOrdersPage />, { route: '/purchase-orders' })
    expect(await screen.findByRole('button', { name: '新建采购单' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /流\s*转/ })).toBeInTheDocument()
  })

  it('[AUTH-02] viewer 看不到采购单写入口', async () => {
    setToken('mock-viewer-token')
    renderWithProviders(<PurchaseOrdersPage />, { route: '/purchase-orders' })
    expect(await screen.findByText('模块尚未实现')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '新建采购单' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /编\s*辑/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /删\s*除/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /流\s*转/ })).not.toBeInTheDocument()
  })
  it('[AUTH-02] buyer 可以看到采购单写入口', async () => {
    setToken('mock-buyer-token')
    renderWithProviders(<PurchaseOrdersPage />, { route: '/purchase-orders' })
    expect(await screen.findByRole('button', { name: '新建采购单' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /编\s*辑/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /删\s*除/ })).toBeInTheDocument()
  })

})
