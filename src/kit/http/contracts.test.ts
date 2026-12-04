import { describe, expect, it } from 'vitest'
import {
  apiErrorSchema,
  canWriteEmployees,
  canWritePurchaseOrders,
  employeeCreateSchema,
  employeeFiltersSchema,
  employeeSchema,
  employeeUpdateSchema,
  healthSchema,
  pageSchema,
  purchaseOrderCreateSchema,
  purchaseOrderTransitionBodySchema,
  purchaseOrderUpdateSchema,
  roleSchema,
} from './contracts'

describe('employeeCreateSchema', () => {
  const valid = {
    name: '王芳',
    email: 'wang.fang@example.com',
    department: 'engineering',
    title: '前端工程师',
    status: 'active',
  }

  it('接受合法输入', () => {
    expect(employeeCreateSchema.safeParse(valid).success).toBe(true)
  })

  it('姓名太短时把错误定位到 name', () => {
    const result = employeeCreateSchema.safeParse({ ...valid, name: '王' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['name'])
    }
  })

  it('邮箱格式错误时拒绝', () => {
    expect(employeeCreateSchema.safeParse({ ...valid, email: 'bad' }).success).toBe(false)
  })
})

describe('purchaseOrderCreateSchema', () => {
  const valid = { employeeId: 'emp_001', amountCents: 19900 }

  it('金额必须是整数分', () => {
    expect(purchaseOrderCreateSchema.safeParse({ ...valid, amountCents: 199.5 }).success).toBe(
      false,
    )
    expect(purchaseOrderCreateSchema.safeParse({ ...valid, amountCents: 0 }).success).toBe(false)
    expect(
      purchaseOrderCreateSchema.safeParse({ ...valid, amountCents: 100_000_001 }).success,
    ).toBe(false)
    expect(purchaseOrderCreateSchema.safeParse(valid).success).toBe(true)
  })

  it('状态流转只接受约定目标值', () => {
    expect(purchaseOrderTransitionBodySchema.safeParse({ to: 'approved' }).success).toBe(true)
    expect(purchaseOrderTransitionBodySchema.safeParse({ to: 'submitted' }).success).toBe(true)
    expect(purchaseOrderTransitionBodySchema.safeParse({ to: 'draft' }).success).toBe(false)
  })

  it('update schema 不含 status，且要求 updatedAt', () => {
    const result = purchaseOrderUpdateSchema.safeParse({
      amountCents: 1000,
      note: '备注',
      updatedAt: '2026-01-05T08:00:00.000Z',
      status: 'approved',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect('status' in result.data).toBe(false)
    }

    expect(purchaseOrderUpdateSchema.safeParse({ amountCents: 1000 }).success).toBe(false)
  })
})

describe('employeeUpdateSchema', () => {
  it('支持部分字段 + updatedAt 乐观锁', () => {
    expect(
      employeeUpdateSchema.safeParse({
        name: '王芳芳',
        updatedAt: '2026-01-05T08:00:00.000Z',
      }).success,
    ).toBe(true)
    expect(employeeUpdateSchema.safeParse({ name: '王芳芳' }).success).toBe(false)
  })
})

describe('查询参数', () => {
  it('默认值生效且字符串数字被转换', () => {
    const parsed = employeeFiltersSchema.parse({ page: '2', pageSize: '20' })
    expect(parsed.page).toBe(2)
    expect(parsed.pageSize).toBe(20)
    expect(parsed.sort).toBe('-createdAt')
  })
})

describe('通用结构', () => {
  it('分页 schema 校验条数与总数', () => {
    const schema = pageSchema(employeeSchema)
    const result = schema.safeParse({ items: [], total: 0, page: 1, pageSize: 10 })
    expect(result.success).toBe(true)
  })

  it('错误体必须带合法 code', () => {
    expect(apiErrorSchema.safeParse({ code: 'NOPE', message: 'x' }).success).toBe(false)
    expect(apiErrorSchema.safeParse({ code: 'CONFLICT', message: '冲突' }).success).toBe(true)
  })

  it('health 契约', () => {
    expect(healthSchema.safeParse({ ok: true, service: 'x' }).success).toBe(true)
    expect(healthSchema.safeParse({ ok: false, service: 'x' }).success).toBe(false)
  })

  it('[AUTH-02] roleSchema 含 buyer；写权限矩阵正确', () => {
    expect(roleSchema.options).toEqual(['admin', 'buyer', 'viewer'])
    expect(canWriteEmployees('admin')).toBe(true)
    expect(canWriteEmployees('buyer')).toBe(false)
    expect(canWriteEmployees('viewer')).toBe(false)
    expect(canWritePurchaseOrders('admin')).toBe(true)
    expect(canWritePurchaseOrders('buyer')).toBe(true)
    expect(canWritePurchaseOrders('viewer')).toBe(false)
  })
})
