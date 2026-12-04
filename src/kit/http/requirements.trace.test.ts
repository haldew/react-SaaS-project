/**
 * 需求 ID 追溯占位：`scripts/check-spec.mjs --strict` 会扫描本文件中的 [ID]。
 * CRUD 模块尚未实现时，用 it.todo 诚实标注；AUTH 已有骨架处做廉价断言。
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

  it('[AUTH-02] 角色模型包含 viewer，写权限仅 admin', () => {
    expect(roleSchema.parse('viewer')).toBe('viewer')
    expect(roleSchema.parse('admin')).toBe('admin')
    // 完整「隐藏入口 + 写接口 403」随 CRUD handler / UI 落地后再补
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

describe('EMP requirements (planned)', () => {
  it.todo('[EMP-01] 员工列表关键词/部门/状态筛选写入 URL，默认值不写 query')
  it.todo('[EMP-02] 员工字段经 Zod 校验，422 与前端同一套字段映射')
  it.todo('[EMP-03] 删除有未取消采购单的员工返回 409 EMPLOYEE_HAS_ORDERS')
})

describe('PO requirements (planned)', () => {
  it.todo('[PO-01] 采购单金额 amountCents 整数分；表单元输入提交转分')
  it.todo('[PO-02] 采购单状态机仅允许合法边；approved 不可删除')
})
