import { setupWorker } from 'msw/browser'
import { handlers } from '@/kit/http/mock/handlers'

export const worker = setupWorker(...handlers)
