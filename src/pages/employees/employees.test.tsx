import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { resetDb } from '@/kit/http/mock/db'
import { setToken } from '@/kit/http/request'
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

describe('员工列表页', () => {
  it('加载并展示员工列表', async () => {
    renderWithProviders(<EmployeesPage />, { route: '/employees' })

    expect(await screen.findByText('王芳')).toBeInTheDocument()
    expect(screen.getByText('共 8 条')).toBeInTheDocument()
  })

  it('[EMP-01] 关键词筛选收敛结果；URL 带 keyword+department 可还原', async () => {
    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    await screen.findByText('王芳')

    await userEvent.type(screen.getByPlaceholderText('搜索员工姓名'), '刘{enter}')

    await waitFor(() => expect(screen.getByText('共 1 条')).toBeInTheDocument())
    expect(screen.getByText('刘洋')).toBeInTheDocument()
    expect(screen.queryByText('王芳')).not.toBeInTheDocument()

    cleanup()

    // 刷新/分享场景：keyword + department 同时从 URL 还原
    renderWithProviders(<EmployeesPage />, {
      route: '/employees?keyword=王&department=engineering',
    })
    await waitFor(() => expect(screen.getByText('共 1 条')).toBeInTheDocument())
    expect(screen.getByText('王芳')).toBeInTheDocument()
    expect(screen.queryByText('刘洋')).not.toBeInTheDocument()
  })

  it('[EMP-02] 姓名过短时阻止提交并显示校验文案', async () => {
    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    await screen.findByText('王芳')

    await userEvent.click(screen.getByRole('button', { name: /新建员工/ }))

    const drawer = await screen.findByRole('dialog')
    await userEvent.type(within(drawer).getByPlaceholderText('例如：王芳'), '王')
    await userEvent.type(
      within(drawer).getByPlaceholderText('name@example.com'),
      'short.name@example.com',
    )
    await userEvent.type(within(drawer).getByPlaceholderText('例如：前端工程师'), '测试')
    await userEvent.click(within(drawer).getByRole('button', { name: /创\s*建/ }))

    expect(await within(drawer).findByText('姓名至少 2 个字')).toBeInTheDocument()
  })

  it('[EMP-03] 删除有未取消采购单的员工时展示冲突文案', async () => {
    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    const nameCell = await screen.findByText('李敏')
    const row = nameCell.closest('tr')
    expect(row).not.toBeNull()

    await userEvent.click(within(row as HTMLElement).getByRole('button', { name: /删\s*除/ }))

    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: /删\s*除/ }))

    expect(await screen.findByText('该员工有 2 张未取消的采购单，不能删除')).toBeInTheDocument()
    expect(screen.getByText('李敏')).toBeInTheDocument()
  })

  it('[AUTH-02] viewer 看不到员工写入口', async () => {
    setToken('mock-viewer-token')
    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    await screen.findByText('王芳')

    expect(screen.queryByRole('button', { name: /新建员工/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /编\s*辑/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /删\s*除/ })).not.toBeInTheDocument()
  })

  it('[AUTH-02] buyer 看不到员工写入口（员工只读）', async () => {
    setToken('mock-buyer-token')
    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    await screen.findByText('王芳')

    expect(screen.queryByRole('button', { name: /新建员工/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /编\s*辑/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /删\s*除/ })).not.toBeInTheDocument()
  })
})
