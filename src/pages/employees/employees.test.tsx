import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { setToken } from '@/kit/http/request'
import { resetDb } from '@/kit/http/mock/db'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/utils'
import EmployeesPage from './index'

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

describe('员工占位页', () => {
  it('管理员看到写入口', async () => {
    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    expect(await screen.findByRole('button', { name: '新建员工' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /编\s*辑/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /删\s*除/ })).toBeInTheDocument()
  })

  it('[AUTH-02] viewer 看不到员工写入口', async () => {
    setToken('mock-viewer-token')
    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    expect(await screen.findByText('模块尚未实现')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '新建员工' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /编\s*辑/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /删\s*除/ })).not.toBeInTheDocument()
  })
  it('[AUTH-02] buyer 看不到员工写入口（员工只读）', async () => {
    setToken('mock-buyer-token')
    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    expect(await screen.findByText('模块尚未实现')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '新建员工' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /编\s*辑/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /删\s*除/ })).not.toBeInTheDocument()
  })

})
