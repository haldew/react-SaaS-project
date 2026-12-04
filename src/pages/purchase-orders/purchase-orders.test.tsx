import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { resetDb } from '@/kit/http/mock/db'
import { request, setToken } from '@/kit/http/request'
import { purchaseOrderPageSchema } from '@/kit/http/contracts'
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

describe('采购单列表页', () => {
  it('加载并展示采购单与金额', async () => {
    renderWithProviders(<PurchaseOrdersPage />, { route: '/purchase-orders' })

    expect(await screen.findByText('共 11 条')).toBeInTheDocument()
    expect(screen.getAllByText(/^PO-\d{8}-\d{4}$/).length).toBeGreaterThan(0)
  })

  it('[PO-01] 新建采购单：异步搜索员工并将金额按分提交', async () => {
    renderWithProviders(<PurchaseOrdersPage />, { route: '/purchase-orders' })
    await screen.findByText('共 11 条')

    await userEvent.click(screen.getByRole('button', { name: /新建采购单/ }))
    const drawer = await screen.findByRole('dialog')
    const employee = within(drawer).getByLabelText('员工')
    await userEvent.click(employee)
    await userEvent.type(employee, '王芳')
    await userEvent.click(
      await screen.findByText(
        (_, el) =>
          el?.classList.contains('ant-select-item-option-content') === true &&
          el.textContent === '王芳',
      ),
    )
    fireEvent.change(within(drawer).getByRole('spinbutton', { name: '金额' }), {
      target: { value: '1234.56' },
    })
    await userEvent.click(within(drawer).getByRole('button', { name: /创\s*建/ }))

    expect(await screen.findByText('已创建')).toBeInTheDocument()
    const page = await request('/purchase-orders', purchaseOrderPageSchema, {
      query: { pageSize: 100 },
    })
    expect(page.items.find((order) => order.amountCents === 123456)).toMatchObject({
      employeeId: 'emp_001',
      status: 'draft',
    })
  })

  it('[PO-02] 草稿可提交并刷新状态', async () => {
    renderWithProviders(<PurchaseOrdersPage />, { route: '/purchase-orders' })
    const draftTags = await screen.findAllByText('草稿')
    const row = draftTags[0].closest('tr')
    expect(row).not.toBeNull()

    await userEvent.click(within(row as HTMLElement).getByRole('button', { name: /提\s*交/ }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: /提\s*交/ }))

    expect(await screen.findByText('提交成功')).toBeInTheDocument()
    await waitFor(() => expect(screen.getAllByText('已提交').length).toBeGreaterThan(0))
  })

  it('[PO-02] 删除已批准采购单时展示 409 文案', async () => {
    renderWithProviders(<PurchaseOrdersPage />, { route: '/purchase-orders' })
    const approvedTags = await screen.findAllByText('已批准')
    const row = approvedTags[0].closest('tr')
    expect(row).not.toBeNull()

    await userEvent.click(within(row as HTMLElement).getByRole('button', { name: /删\s*除/ }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: /删\s*除/ }))

    expect(await screen.findByText('已批准的采购单不可删除')).toBeInTheDocument()
  })

  it('[AUTH-02] viewer 看不到采购单写入口与流转', async () => {
    setToken('mock-viewer-token')
    renderWithProviders(<PurchaseOrdersPage />, { route: '/purchase-orders' })
    expect(await screen.findByText('共 11 条')).toBeInTheDocument()

    expect(screen.queryByRole('button', { name: /新建采购单/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /编\s*辑/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /删\s*除/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /提\s*交/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /批\s*准/ })).not.toBeInTheDocument()
  })

  it('[AUTH-02] buyer 可以看到采购单新建入口', async () => {
    setToken('mock-buyer-token')
    renderWithProviders(<PurchaseOrdersPage />, { route: '/purchase-orders' })
    expect(await screen.findByText('共 11 条')).toBeInTheDocument()

    expect(screen.getByRole('button', { name: /新建采购单/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /新建采购单/ }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })
})
