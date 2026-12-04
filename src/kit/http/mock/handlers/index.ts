import { authHandlers } from './auth'
import { healthHandlers } from './health'

export const handlers = [...healthHandlers, ...authHandlers]

/** 契约测试与文档用的端点清单；业务接口后续模块补齐后同步这里 */
export const ENDPOINTS = [
  { method: 'GET', path: '/api/health' },
  { method: 'POST', path: '/api/auth/login' },
  { method: 'GET', path: '/api/auth/me' },
  { method: 'POST', path: '/api/auth/logout' },
] as const
