import { http } from 'msw'
import { healthSchema } from '../../contracts'
import { API_PREFIX, json, mockDelay } from '../helpers'

export const healthHandlers = [
  http.get(`${API_PREFIX}/health`, async () => {
    await mockDelay()
    return json(healthSchema.parse({ ok: true, service: 'react-saas-project' }))
  }),
]
