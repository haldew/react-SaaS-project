import { authHandlers } from './auth'
import { employeeHandlers } from './employees'
import { healthHandlers } from './health'
import { purchaseOrderHandlers } from './purchase-orders'

export const handlers = [
  ...healthHandlers,
  ...authHandlers,
  ...employeeHandlers,
  ...purchaseOrderHandlers,
]

/** 契约测试与文档用的端点清单；新增接口必须同步这里 */
export const ENDPOINTS = [
  { method: 'GET', path: '/api/health' },
  { method: 'POST', path: '/api/auth/login' },
  { method: 'GET', path: '/api/auth/me' },
  { method: 'POST', path: '/api/auth/logout' },
  { method: 'GET', path: '/api/employees' },
  { method: 'POST', path: '/api/employees' },
  { method: 'GET', path: '/api/employees/options' },
  { method: 'GET', path: '/api/employees/:id' },
  { method: 'PATCH', path: '/api/employees/:id' },
  { method: 'DELETE', path: '/api/employees/:id' },
  { method: 'GET', path: '/api/purchase-orders' },
  { method: 'POST', path: '/api/purchase-orders' },
  { method: 'GET', path: '/api/purchase-orders/:id' },
  { method: 'PATCH', path: '/api/purchase-orders/:id' },
  { method: 'DELETE', path: '/api/purchase-orders/:id' },
  { method: 'POST', path: '/api/purchase-orders/:id/transition' },
] as const
