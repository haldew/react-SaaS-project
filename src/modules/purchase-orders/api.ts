import { request, requestVoid } from '@/kit/http/request'
import {
  purchaseOrderPageSchema,
  purchaseOrderSchema,
  type PurchaseOrder,
  type PurchaseOrderCreate,
  type PurchaseOrderFilters,
  type PurchaseOrderUpdate,
} from '@/kit/http/contracts'

export type TransitionTarget = 'submitted' | 'approved' | 'rejected' | 'cancelled'

export const purchaseOrdersApi = {
  list: (filters: PurchaseOrderFilters, signal?: AbortSignal) =>
    request('/purchase-orders', purchaseOrderPageSchema, { query: filters, signal }),

  get: (id: string) => request(`/purchase-orders/${encodeURIComponent(id)}`, purchaseOrderSchema),

  create: (input: PurchaseOrderCreate) =>
    request('/purchase-orders', purchaseOrderSchema, { method: 'POST', body: input }),

  update: (id: string, input: PurchaseOrderUpdate) =>
    request(`/purchase-orders/${encodeURIComponent(id)}`, purchaseOrderSchema, {
      method: 'PATCH',
      body: input,
    }),

  remove: (id: string) => requestVoid(`/purchase-orders/${encodeURIComponent(id)}`),

  transition: (id: string, to: TransitionTarget) =>
    request(`/purchase-orders/${encodeURIComponent(id)}/transition`, purchaseOrderSchema, {
      method: 'POST',
      body: { to },
    }),
}

export type { PurchaseOrder }
