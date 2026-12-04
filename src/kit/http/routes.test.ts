import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { server } from '@/test/msw/server'
import { request, requestVoid, setToken } from './request'
import { resetDb } from './mock/db'
import { ENDPOINTS, handlers } from './mock/handlers'
import {
  employeeOptionsSchema,
  employeePageSchema,
  employeeSchema,
  healthSchema,
  loginResponseSchema,
  meResponseSchema,
  purchaseOrderPageSchema,
  purchaseOrderSchema,
} from './contracts'

type ContractCase = {
  name: string
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  endpoint: { method: string; path: string }
  run: () => Promise<void>
}

const ADMIN_TOKEN = 'mock-admin-token'

const cases: ContractCase[] = [
  {
    name: 'GET /health',
    method: 'GET',
    endpoint: { method: 'GET', path: '/api/health' },
    run: async () => {
      const result = await request('/health', healthSchema)
      expect(result.ok).toBe(true)
    },
  },
  {
    name: 'POST /auth/login',
    method: 'POST',
    endpoint: { method: 'POST', path: '/api/auth/login' },
    run: async () => {
      const result = await request('/auth/login', loginResponseSchema, {
        method: 'POST',
        body: { email: 'ops.lead@acme-erp.test', password: 'Lead#Ops9x' },
      })
      expect(result.user.role).toBe('admin')
    },
  },
  {
    name: 'GET /auth/me',
    method: 'GET',
    endpoint: { method: 'GET', path: '/api/auth/me' },
    run: async () => {
      setToken(ADMIN_TOKEN)
      const result = await request('/auth/me', meResponseSchema)
      expect(result.user.email).toBe('ops.lead@acme-erp.test')
    },
  },
  {
    name: 'POST /auth/logout',
    method: 'POST',
    endpoint: { method: 'POST', path: '/api/auth/logout' },
    run: async () => {
      setToken(ADMIN_TOKEN)
      await expect(requestVoid('/auth/logout', { method: 'POST' })).resolves.toBeUndefined()
    },
  },
  {
    name: 'GET /employees',
    method: 'GET',
    endpoint: { method: 'GET', path: '/api/employees' },
    run: async () => {
      const page = await request('/employees', employeePageSchema)
      expect(page.items.length).toBeGreaterThan(0)
    },
  },
  {
    name: 'POST /employees',
    method: 'POST',
    endpoint: { method: 'POST', path: '/api/employees' },
    run: async () => {
      setToken(ADMIN_TOKEN)
      const created = await request('/employees', employeeSchema, {
        method: 'POST',
        body: {
          name: '契约测试员工',
          email: 'contract.emp@example.com',
          department: 'ops',
          title: '测试',
          status: 'active',
        },
      })
      expect(created.id).toMatch(/^emp_/)
    },
  },
  {
    name: 'GET /employees/options',
    method: 'GET',
    endpoint: { method: 'GET', path: '/api/employees/options' },
    run: async () => {
      const result = await request('/employees/options', employeeOptionsSchema, {
        query: { keyword: '王' },
      })
      expect(result.items.map((item) => item.name)).toContain('王芳')
    },
  },
  {
    name: 'GET /employees/:id',
    method: 'GET',
    endpoint: { method: 'GET', path: '/api/employees/:id' },
    run: async () => {
      const employee = await request('/employees/emp_001', employeeSchema)
      expect(employee.name).toBe('王芳')
    },
  },
  {
    name: 'PATCH /employees/:id',
    method: 'PATCH',
    endpoint: { method: 'PATCH', path: '/api/employees/:id' },
    run: async () => {
      setToken(ADMIN_TOKEN)
      const current = await request('/employees/emp_001', employeeSchema)
      const updated = await request('/employees/emp_001', employeeSchema, {
        method: 'PATCH',
        body: { title: '高级前端工程师', updatedAt: current.updatedAt },
      })
      expect(updated.title).toBe('高级前端工程师')
    },
  },
  {
    name: 'DELETE /employees/:id',
    method: 'DELETE',
    endpoint: { method: 'DELETE', path: '/api/employees/:id' },
    run: async () => {
      setToken(ADMIN_TOKEN)
      await expect(requestVoid('/employees/emp_004')).resolves.toBeUndefined()
      await expect(request('/employees/emp_004', employeeSchema)).rejects.toMatchObject({
        code: 'NOT_FOUND',
      })
    },
  },
  {
    name: 'GET /purchase-orders',
    method: 'GET',
    endpoint: { method: 'GET', path: '/api/purchase-orders' },
    run: async () => {
      const page = await request('/purchase-orders', purchaseOrderPageSchema)
      expect(page.items.length).toBeGreaterThan(0)
    },
  },
  {
    name: 'POST /purchase-orders',
    method: 'POST',
    endpoint: { method: 'POST', path: '/api/purchase-orders' },
    run: async () => {
      setToken(ADMIN_TOKEN)
      const created = await request('/purchase-orders', purchaseOrderSchema, {
        method: 'POST',
        body: { employeeId: 'emp_001', amountCents: 1000 },
      })
      expect(created.status).toBe('draft')
    },
  },
  {
    name: 'GET /purchase-orders/:id',
    method: 'GET',
    endpoint: { method: 'GET', path: '/api/purchase-orders/:id' },
    run: async () => {
      const order = await request('/purchase-orders/po_001', purchaseOrderSchema)
      expect(order.id).toBe('po_001')
    },
  },
  {
    name: 'PATCH /purchase-orders/:id',
    method: 'PATCH',
    endpoint: { method: 'PATCH', path: '/api/purchase-orders/:id' },
    run: async () => {
      setToken(ADMIN_TOKEN)
      const current = await request('/purchase-orders/po_001', purchaseOrderSchema)
      const updated = await request('/purchase-orders/po_001', purchaseOrderSchema, {
        method: 'PATCH',
        body: { amountCents: 2000, updatedAt: current.updatedAt },
      })
      expect(updated.amountCents).toBe(2000)
    },
  },
  {
    name: 'DELETE /purchase-orders/:id',
    method: 'DELETE',
    endpoint: { method: 'DELETE', path: '/api/purchase-orders/:id' },
    run: async () => {
      setToken(ADMIN_TOKEN)
      const created = await request('/purchase-orders', purchaseOrderSchema, {
        method: 'POST',
        body: { employeeId: 'emp_001', amountCents: 1000 },
      })
      await expect(requestVoid(`/purchase-orders/${created.id}`)).resolves.toBeUndefined()
      await expect(
        request(`/purchase-orders/${created.id}`, purchaseOrderSchema),
      ).rejects.toMatchObject({ code: 'NOT_FOUND' })
    },
  },
  {
    name: 'POST /purchase-orders/:id/transition',
    method: 'POST',
    endpoint: { method: 'POST', path: '/api/purchase-orders/:id/transition' },
    run: async () => {
      setToken(ADMIN_TOKEN)
      const updated = await request('/purchase-orders/po_001/transition', purchaseOrderSchema, {
        method: 'POST',
        body: { to: 'submitted' },
      })
      expect(updated.status).toBe('submitted')
    },
  },
]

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

describe('16 个端点契约', () => {
  it('ENDPOINTS 与注册的 handler 数量一致，且每个端点都有请求用例', () => {
    expect(handlers).toHaveLength(16)
    expect(ENDPOINTS).toHaveLength(16)

    const covered = new Set(cases.map((item) => `${item.method} ${item.endpoint.path}`))
    for (const endpoint of ENDPOINTS) {
      expect(covered.has(`${endpoint.method} ${endpoint.path}`)).toBe(true)
    }
    expect(covered.size).toBe(ENDPOINTS.length)
  })

  it.each(cases)('$name 可请求并通过响应 schema', async ({ run }) => {
    await run()
  })
})
