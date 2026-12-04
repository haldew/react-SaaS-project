import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { server } from '@/test/msw/server'
import { request, requestVoid, setToken } from './request'
import { isApiError } from './http-error'
import { resetDb } from './mock/db'
import {
  employeePageSchema,
  employeeSchema,
  loginResponseSchema,
  meResponseSchema,
  purchaseOrderPageSchema,
  purchaseOrderSchema,
  type PurchaseOrder,
} from './contracts'

async function loginAs(role: 'admin' | 'buyer' | 'viewer'): Promise<void> {
  const credentials = {
    admin: { email: 'ops.lead@acme-erp.test', password: 'Lead#Ops9x' },
    buyer: { email: 'buyer.po@acme-erp.test', password: 'Buyer#Po27x' },
    viewer: { email: 'audit.ro@acme-erp.test', password: 'Audit#Ro48' },
  }[role]
  const result = await request('/auth/login', loginResponseSchema, {
    method: 'POST',
    body: credentials,
  })
  setToken(result.token)
}

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  server.resetHandlers()
  resetDb()
  setToken(null)
})
afterAll(() => server.close())

describe('员工接口', () => {
  it('[EMP-01] 列表支持关键词与部门筛选，并返回分页结构', async () => {
    const page = await request('/employees', employeePageSchema, {
      query: { keyword: '王', department: 'engineering' },
    })
    expect(page.total).toBeGreaterThan(0)
    expect(page.items.every((item) => item.name.includes('王'))).toBe(true)
    expect(page.items.every((item) => item.department === 'engineering')).toBe(true)
    expect(page.page).toBe(1)
    expect(page.pageSize).toBe(10)
  })

  it('[EMP-02] 创建时姓名过短返回 422 并定位到 name', async () => {
    await loginAs('admin')
    const error = await request('/employees', employeeSchema, {
      method: 'POST',
      body: {
        name: '王',
        email: 'short.name@example.com',
        department: 'engineering',
        title: '工程师',
        status: 'active',
      },
    }).catch((caught: unknown) => caught)

    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) {
      expect(error.status).toBe(422)
      expect(error.code).toBe('VALIDATION_ERROR')
      expect(error.fields?.name).toBeTruthy()
    }
  })

  it('[EMP-02] 管理员可以创建员工并出现在列表里', async () => {
    await loginAs('admin')
    const created = await request('/employees', employeeSchema, {
      method: 'POST',
      body: {
        name: '测试员工',
        email: 'test.employee@example.com',
        department: 'ops',
        title: '测试专员',
        status: 'active',
      },
    })
    expect(created.id).toMatch(/^emp_/)

    const page = await request('/employees', employeePageSchema, { query: { keyword: '测试员工' } })
    expect(page.items.some((item) => item.id === created.id)).toBe(true)
  })

  it('更新时 updatedAt 过期返回 409 STALE_WRITE', async () => {
    await loginAs('admin')
    const current = await request('/employees/emp_001', employeeSchema)
    const error = await request('/employees/emp_001', employeeSchema, {
      method: 'PATCH',
      body: { name: '改名失败', updatedAt: '2000-01-01T00:00:00.000Z' },
    }).catch((caught: unknown) => caught)

    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) expect(error.code).toBe('STALE_WRITE')
    expect(current.updatedAt).not.toBe('2000-01-01T00:00:00.000Z')
  })

  it('[EMP-03] 删除有未取消采购单的员工返回 409 EMPLOYEE_HAS_ORDERS', async () => {
    await loginAs('admin')
    const error = await requestVoid('/employees/emp_003').catch((caught: unknown) => caught)

    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) {
      expect(error.status).toBe(409)
      expect(error.code).toBe('EMPLOYEE_HAS_ORDERS')
      expect(error.details?.orderCount).toBe(2)
    }
  })

  it('[EMP-03] 仅有已取消采购单的员工可以删除', async () => {
    await loginAs('admin')
    await expect(requestVoid('/employees/emp_004')).resolves.toBeUndefined()
    await expect(request('/employees/emp_004', employeeSchema)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    })
  })

  it('[AUTH-02] viewer 写员工返回 403', async () => {
    await loginAs('viewer')
    const error = await request('/employees', employeeSchema, {
      method: 'POST',
      body: {
        name: '只读员工',
        email: 'viewer.emp@example.com',
        department: 'hr',
        title: '观察员',
        status: 'active',
      },
    }).catch((caught: unknown) => caught)

    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) expect(error.code).toBe('FORBIDDEN')
  })

  it('[AUTH-02] buyer 写员工返回 403', async () => {
    await loginAs('buyer')
    const error = await request('/employees', employeeSchema, {
      method: 'POST',
      body: {
        name: '采购员员工',
        email: 'buyer.emp@example.com',
        department: 'ops',
        title: '采购观察',
        status: 'active',
      },
    }).catch((caught: unknown) => caught)

    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) expect(error.code).toBe('FORBIDDEN')
  })

  it('员工改名后采购单内嵌姓名同步', async () => {
    await loginAs('admin')
    const current = await request('/employees/emp_001', employeeSchema)
    const renamed = '王芳（已改名）'
    await request('/employees/emp_001', employeeSchema, {
      method: 'PATCH',
      body: { name: renamed, updatedAt: current.updatedAt },
    })

    const page = await request('/purchase-orders', purchaseOrderPageSchema, {
      query: { employeeId: 'emp_001' },
    })
    expect(page.items.length).toBeGreaterThan(0)
    expect(page.items.every((order) => order.employee.name === renamed)).toBe(true)
  })
})

describe('采购单接口', () => {
  it('[PO-01] 按状态筛选只返回该状态，且内联员工名', async () => {
    const page = await request('/purchase-orders', purchaseOrderPageSchema, {
      query: { status: 'approved' },
    })
    expect(page.items.length).toBeGreaterThan(0)
    expect(page.items.every((order) => order.status === 'approved')).toBe(true)
    expect(page.items[0].employee.name).toBeTruthy()
  })

  it('[PO-01] 创建采购单金额按分保存，初始为 draft', async () => {
    await loginAs('admin')
    const created = await request('/purchase-orders', purchaseOrderSchema, {
      method: 'POST',
      body: { employeeId: 'emp_001', amountCents: 123456 },
    })
    expect(created.amountCents).toBe(123456)
    expect(created.status).toBe('draft')
    expect(created.poNo).toMatch(/^PO-\d{8}-\d{4}$/)
    expect(created.employee).toEqual({ id: 'emp_001', name: '王芳' })
  })

  it('[PO-01] 给 inactive 员工建单返回 422 EMPLOYEE_INACTIVE', async () => {
    await loginAs('admin')
    const error = await request('/purchase-orders', purchaseOrderSchema, {
      method: 'POST',
      body: { employeeId: 'emp_005', amountCents: 1000 },
    }).catch((caught: unknown) => caught)

    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) {
      expect(error.status).toBe(422)
      expect(error.code).toBe('EMPLOYEE_INACTIVE')
      expect(error.fields?.employeeId).toBeTruthy()
    }
  })

  it('[PO-02] 非法状态流转返回 409 INVALID_TRANSITION', async () => {
    await loginAs('admin')
    const before = await request('/purchase-orders/po_001', purchaseOrderSchema)
    expect(before.status).toBe('draft')

    const error = await request('/purchase-orders/po_001/transition', purchaseOrderSchema, {
      method: 'POST',
      body: { to: 'approved' },
    }).catch((caught: unknown) => caught)

    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) expect(error.code).toBe('INVALID_TRANSITION')

    const after = await request('/purchase-orders/po_001', purchaseOrderSchema)
    expect(after.status).toBe('draft')
  })

  it('[PO-02] draft→submitted→approved 合法流转', async () => {
    await loginAs('admin')
    const submitted = await request('/purchase-orders/po_001/transition', purchaseOrderSchema, {
      method: 'POST',
      body: { to: 'submitted' },
    })
    expect(submitted.status).toBe('submitted')

    const approved = await request('/purchase-orders/po_001/transition', purchaseOrderSchema, {
      method: 'POST',
      body: { to: 'approved' },
    })
    expect(approved.status).toBe('approved')
  })

  it('[PO-02] 已批准采购单不可删除', async () => {
    await loginAs('admin')
    const approved = (
      await request('/purchase-orders', purchaseOrderPageSchema, { query: { status: 'approved' } })
    ).items[0] as PurchaseOrder
    const error = await requestVoid(`/purchase-orders/${approved.id}`).catch(
      (caught: unknown) => caught,
    )
    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) expect(error.code).toBe('PURCHASE_ORDER_APPROVED')

    const still = await request(`/purchase-orders/${approved.id}`, purchaseOrderSchema)
    expect(still.id).toBe(approved.id)
  })

  it('删除当天采购单后新建不会复用单号', async () => {
    await loginAs('admin')
    const first = await request('/purchase-orders', purchaseOrderSchema, {
      method: 'POST',
      body: { employeeId: 'emp_001', amountCents: 1000 },
    })
    const second = await request('/purchase-orders', purchaseOrderSchema, {
      method: 'POST',
      body: { employeeId: 'emp_001', amountCents: 1000 },
    })
    await requestVoid(`/purchase-orders/${first.id}`)

    const third = await request('/purchase-orders', purchaseOrderSchema, {
      method: 'POST',
      body: { employeeId: 'emp_001', amountCents: 1000 },
    })
    expect(third.poNo).not.toBe(second.poNo)
    expect(new Set([first.poNo, second.poNo, third.poNo]).size).toBe(3)
  })

  it('[AUTH-02] viewer 创建采购单返回 403', async () => {
    await loginAs('viewer')
    const error = await request('/purchase-orders', purchaseOrderSchema, {
      method: 'POST',
      body: { employeeId: 'emp_001', amountCents: 1000 },
    }).catch((caught: unknown) => caught)

    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) expect(error.code).toBe('FORBIDDEN')
  })

  it('[AUTH-02] buyer 可创建采购单', async () => {
    await loginAs('buyer')
    const created = await request('/purchase-orders', purchaseOrderSchema, {
      method: 'POST',
      body: { employeeId: 'emp_001', amountCents: 2500 },
    })
    expect(created.status).toBe('draft')
    expect(created.amountCents).toBe(2500)
  })
})

describe('鉴权接口', () => {
  it('[AUTH-01] 登录后可获取当前用户', async () => {
    await loginAs('admin')
    const me = await request('/auth/me', meResponseSchema)
    expect(me.user.email).toBe('ops.lead@acme-erp.test')
    expect(me.user.role).toBe('admin')
  })

  it('未登录访问 me 返回 401', async () => {
    const error = await request('/auth/me', meResponseSchema).catch((caught: unknown) => caught)
    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) expect(error.status).toBe(401)
  })

  it('[AUTH-03] 403 之后会话仍然有效', async () => {
    await loginAs('viewer')
    await expect(
      request('/employees', employeeSchema, {
        method: 'POST',
        body: {
          name: '只读员工',
          email: 'viewer.emp2@example.com',
          department: 'hr',
          title: '观察员',
          status: 'active',
        },
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })

    const me = await request('/auth/me', meResponseSchema)
    expect(me.user.role).toBe('viewer')
  })
})

describe('错误归一化', () => {
  it('不存在的资源返回 404 且错误体合法', async () => {
    const error = await request('/employees/emp_999', employeeSchema).catch(
      (caught: unknown) => caught,
    )
    expect(isApiError(error)).toBe(true)
    if (isApiError(error)) {
      expect(error.status).toBe(404)
      expect(error.message).toBe('员工不存在')
    }
  })
})
