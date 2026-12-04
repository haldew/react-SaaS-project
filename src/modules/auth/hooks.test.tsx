import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { setToken } from '@/kit/http/request'
import { resetDb } from '@/kit/http/mock/db'
import { server } from '@/test/msw/server'
import { wrapper } from '@/test/utils'
import { useCanWriteEmployees, useCanWritePurchaseOrders, useCurrentUser } from './hooks'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
beforeEach(() => {
  resetDb()
  setToken(null)
})
afterEach(() => {
  server.resetHandlers()
  setToken(null)
})
afterAll(() => server.close())

describe('auth hooks', () => {
  it('[AUTH-01] 有 token 时通过 /auth/me 恢复会话', async () => {
    setToken('mock-admin-token')
    const { result } = renderHook(() => useCurrentUser(), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.user.role).toBe('admin')
    expect(result.current.data?.user.email).toBe('ops.lead@acme-erp.test')
  })

  it('[AUTH-02] 员工写：admin true；buyer/viewer false', async () => {
    setToken('mock-admin-token')
    const admin = renderHook(() => useCanWriteEmployees(), { wrapper })
    await waitFor(() => expect(admin.result.current).toBe(true))

    setToken('mock-buyer-token')
    const buyer = renderHook(() => useCanWriteEmployees(), { wrapper })
    await waitFor(() => expect(buyer.result.current).toBe(false))

    setToken('mock-viewer-token')
    const viewer = renderHook(() => useCanWriteEmployees(), { wrapper })
    await waitFor(() => expect(viewer.result.current).toBe(false))
  })

  it('[AUTH-02] 采购单写：admin/buyer true；viewer false', async () => {
    setToken('mock-admin-token')
    const admin = renderHook(() => useCanWritePurchaseOrders(), { wrapper })
    await waitFor(() => expect(admin.result.current).toBe(true))

    setToken('mock-buyer-token')
    const buyer = renderHook(() => useCanWritePurchaseOrders(), { wrapper })
    await waitFor(() => expect(buyer.result.current).toBe(true))

    setToken('mock-viewer-token')
    const viewer = renderHook(() => useCanWritePurchaseOrders(), { wrapper })
    await waitFor(() => expect(viewer.result.current).toBe(false))
  })
})
