import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '@/kit/http/http-error'
import { PagedTable } from './PagedTable'
import { renderWithProviders } from '@/test/utils'

type Row = { id: string; name: string }

const columns = [{ title: '姓名', dataIndex: 'name' }]
const rows: Row[] = [{ id: 'emp_1', name: '陈一' }]
const pagination = { page: 1, pageSize: 10, total: 1, onChange: () => {} }

describe('PagedTable', () => {
  it('success 时渲染数据行', () => {
    renderWithProviders(
      <PagedTable
        columns={columns}
        rows={rows}
        rowKey="id"
        status="success"
        pagination={pagination}
      />,
    )
    expect(screen.getByText('陈一')).toBeInTheDocument()
  })

  it('loading 时不渲染空态文案', () => {
    const { container } = renderWithProviders(
      <PagedTable
        columns={columns}
        rows={[]}
        rowKey="id"
        status="loading"
        pagination={{ ...pagination, total: 0 }}
        empty={{ title: '暂无员工' }}
      />,
    )
    expect(container.querySelector('.ant-spin')).toBeTruthy()
    expect(screen.queryByText('暂无员工')).not.toBeInTheDocument()
  })

  it('empty 时展示空态与行动按钮', () => {
    renderWithProviders(
      <PagedTable
        columns={columns}
        rows={[]}
        rowKey="id"
        status="empty"
        pagination={{ ...pagination, total: 0 }}
        empty={{ title: '暂无员工', action: <button type="button">新建员工</button> }}
      />,
    )
    expect(screen.getByText('暂无员工')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '新建员工' })).toBeInTheDocument()
  })

  it('排序变化归一化为 asc/desc', async () => {
    const onSortChange = vi.fn()
    renderWithProviders(
      <PagedTable
        columns={[{ title: '姓名', dataIndex: 'name', sorter: true }]}
        rows={[
          { id: '1', name: 'A' },
          { id: '2', name: 'B' },
        ]}
        rowKey="id"
        status="success"
        pagination={pagination}
        sort={null}
        onSortChange={onSortChange}
      />,
    )

    fireEvent.click(screen.getByText('姓名'))
    await waitFor(() => expect(onSortChange).toHaveBeenCalledWith({ field: 'name', order: 'asc' }))
  })

  it('分页变化回调 page / pageSize', async () => {
    const onChange = vi.fn()
    renderWithProviders(
      <PagedTable
        columns={columns}
        rows={[
          { id: '1', name: 'A' },
          { id: '2', name: 'B' },
        ]}
        rowKey="id"
        status="success"
        pagination={{ page: 1, pageSize: 1, total: 2, onChange }}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: '页 2' }))
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(2, 1))
  })

  it('error 时展示错误与重试', async () => {
    const onRetry = vi.fn()
    renderWithProviders(
      <PagedTable
        columns={columns}
        rows={[]}
        rowKey="id"
        status="error"
        error={new ApiError(500, 'INTERNAL', '服务开小差了')}
        onRetry={onRetry}
        pagination={pagination}
      />,
    )
    expect(screen.getByText('服务开小差了')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /重\s*试/ }))
    await waitFor(() => expect(onRetry).toHaveBeenCalledTimes(1))
  })
})
