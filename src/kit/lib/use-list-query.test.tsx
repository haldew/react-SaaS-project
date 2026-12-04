import { describe, expect, it } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useListQuery } from './use-list-query'
import { wrapper } from '@/test/utils'

type Row = { id: string; name: string }

describe('useListQuery', () => {
  it('成功且有数据时 status=success，暴露 rows/total', async () => {
    const { result } = renderHook(
      () =>
        useListQuery<Row>({
          queryKey: ['resource-list', 'success'],
          queryFn: async () => ({
            items: [{ id: '1', name: 'alpha' }],
            total: 1,
          }),
        }),
      { wrapper },
    )

    expect(result.current.status).toBe('loading')

    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.rows).toEqual([{ id: '1', name: 'alpha' }])
    expect(result.current.total).toBe(1)
    expect(result.current.query.isSuccess).toBe(true)
  })

  it('空列表时 status=empty，total 为 0', async () => {
    const { result } = renderHook(
      () =>
        useListQuery<Row>({
          queryKey: ['resource-list', 'empty'],
          queryFn: async () => ({ items: [], total: 0 }),
        }),
      { wrapper },
    )

    await waitFor(() => expect(result.current.status).toBe('empty'))
    expect(result.current.rows).toEqual([])
    expect(result.current.total).toBe(0)
  })

  it('请求失败时 status=error', async () => {
    const { result } = renderHook(
      () =>
        useListQuery<Row>({
          queryKey: ['resource-list', 'error'],
          queryFn: async () => {
            throw new Error('boom')
          },
        }),
      { wrapper },
    )

    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current.rows).toEqual([])
    expect(result.current.total).toBe(0)
    expect(result.current.query.isError).toBe(true)
  })
})
