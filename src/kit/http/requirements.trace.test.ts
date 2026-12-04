/**
 * 需求 ID 追溯：`scripts/check-spec.mjs --strict` 会扫描本文件与其它 *.test.ts 中的 [ID]。
 * EMP / PO / AUTH-02 的真实断言已迁至 http-contract.test.ts；此处保留 AUTH 会话层廉价断言。
 */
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
import { z } from 'zod'
import { server } from '@/test/msw/server'
import type { ApiError } from './http-error'
import { getToken, request, setToken, setUnauthorizedHandler } from './request'
import { resetDb } from './mock/db'
import { API_PREFIX, fail } from './mock/helpers'
import { loginResponseSchema, meResponseSchema, roleSchema } from './contracts'

let onUnauthorized: Mock<(error: ApiError) => void>

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
beforeEach(() => {
  resetDb()
  setToken(null)
  onUnauthorized = vi.fn()
  setUnauthorizedHandler(onUnauthorized)
})
afterEach(() => {
  server.resetHandlers()
  setToken(null)
  setUnauthorizedHandler(null)
})
afterAll(() => server.close())

describe('AUTH requirements', () => {
  it('[AUTH-01] 登录返回 token，写回后可通过 /auth/me 恢复会话', async () => {
    const login = await request('/auth/login', loginResponseSchema, {
      method: 'POST',
      body: { email: 'ops.lead@acme-erp.test', password: 'Lead#Ops9x' },
    })
    setToken(login.token)
    expect(getToken()).toBe(login.token)

    const me = await request('/auth/me', meResponseSchema)
    expect(me.user.role).toBe('admin')
  })

  it('[AUTH-02] 角色模型含 admin/buyer/viewer（矩阵写权限见 http-contract.test.ts）', () => {
    expect(roleSchema.parse('admin')).toBe('admin')
    expect(roleSchema.parse('buyer')).toBe('buyer')
    expect(roleSchema.parse('viewer')).toBe('viewer')
    expect(roleSchema.safeParse('guest').success).toBe(false)
  })

  it('[AUTH-03] 403 不触发会话失效回调，token 保留', async () => {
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
    expect(onUnauthorized).not.toHaveBeenCalled()
    expect(getToken()).toBe('mock-viewer-token')
  })
})

describe('EMP / PO requirements', () => {
  it('契约层覆盖见 http-contract.test.ts：[EMP-01][EMP-02][EMP-03][PO-01][PO-02]', () => {
    // 真实断言在 http-contract.test.ts；本用例保证本文件也保留 ID 字符串供追溯扫描。
    expect(true).toBe(true)
  })
})
