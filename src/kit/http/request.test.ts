import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from 'vitest'
import { http } from 'msw'
import { server } from '@/test/msw/server'
import type { ApiError } from './http-error'
import {
  getToken,
  request,
  requestVoid,
  setForbiddenHandler,
  setToken,
  setUnauthorizedHandler,
} from './request'
import { resetDb } from './mock/db'
import { API_PREFIX, fail } from './mock/helpers'
import { healthSchema, loginResponseSchema, meResponseSchema } from './contracts'
import { z } from 'zod'

let onUnauthorized: Mock<(error: ApiError) => void>
let onForbidden: Mock<(error: ApiError) => void>

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
beforeEach(() => {
  resetDb()
  setToken(null)
  onUnauthorized = vi.fn()
  onForbidden = vi.fn()
  setUnauthorizedHandler(onUnauthorized)
  setForbiddenHandler(onForbidden)
})
afterEach(() => {
  server.resetHandlers()
  setToken(null)
  setUnauthorizedHandler(null)
  setForbiddenHandler(null)
})
afterAll(() => server.close())

describe('client + auth stub', () => {
  it('health 可走唯一 request 出口', async () => {
    const data = await request('/health', healthSchema)
    expect(data).toEqual({ ok: true, service: 'react-saas-project' })
  })

  it('登录成功返回 token', async () => {
    const result = await request('/auth/login', loginResponseSchema, {
      method: 'POST',
      body: { email: 'ops.lead@acme-erp.test', password: 'Lead#Ops9x' },
    })
    expect(result.token).toBe('mock-admin-token')
    expect(result.user.role).toBe('admin')
  })

  it('普通接口 401 调用一次性处理回调', async () => {
    setToken('expired-token')
    const error = await request('/auth/me', meResponseSchema).catch((caught: unknown) => caught)

    expect(error).toMatchObject({ status: 401, code: 'UNAUTHORIZED' })
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('requestVoid 的 401 也走同一回调', async () => {
    setToken('expired-token')
    server.use(http.delete(`${API_PREFIX}/probe-void`, () => fail(401, 'UNAUTHORIZED', '请先登录')))
    const error = await requestVoid('/probe-void').catch((caught: unknown) => caught)

    expect(error).toMatchObject({ status: 401, code: 'UNAUTHORIZED' })
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('登录失败 401 不触发会话失效', async () => {
    const error = await request('/auth/login', loginResponseSchema, {
      method: 'POST',
      body: { email: 'ops.lead@acme-erp.test', password: 'wrong-password' },
    }).catch((caught: unknown) => caught)

    expect(error).toMatchObject({ status: 401, code: 'UNAUTHORIZED' })
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('[AUTH-03] 403 触发 forbidden 回调，不清 token、不触发会话失效', async () => {
    setToken('mock-viewer-token')
    server.use(
      http.post(`${API_PREFIX}/probe-forbidden`, () =>
        fail(403, 'FORBIDDEN', '当前角色无权限执行该操作'),
      ),
    )

    const error = await request('/probe-forbidden', z.unknown(), { method: 'POST' }).catch(
      (caught: unknown) => caught,
    )

    expect(error).toMatchObject({ status: 403, code: 'FORBIDDEN' })
    expect(onForbidden).toHaveBeenCalledTimes(1)
    expect(onUnauthorized).not.toHaveBeenCalled()
    expect(getToken()).toBe('mock-viewer-token')
  })
})
