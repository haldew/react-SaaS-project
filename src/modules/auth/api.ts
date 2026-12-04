import { request, requestVoid } from '@/kit/http/request'
import { loginResponseSchema, meResponseSchema } from '@/kit/http/contracts'

export const authApi = {
  login: (email: string, password: string) =>
    request('/auth/login', loginResponseSchema, {
      method: 'POST',
      body: { email, password },
    }),

  me: () => request('/auth/me', meResponseSchema),

  logout: () => requestVoid('/auth/logout', { method: 'POST' }),
}
