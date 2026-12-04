import { setupServer } from 'msw/node'
import { handlers } from '@/kit/http/mock/handlers'

export const server = setupServer(...handlers)
