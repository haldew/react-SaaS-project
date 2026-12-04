import type { EmployeeFilters, PurchaseOrderFilters } from '@/kit/http/contracts'

export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  employees: {
    list: (filters: EmployeeFilters) => ['employees', 'list', filters] as const,
    detail: (id: string) => ['employees', 'detail', id] as const,
  },
  purchaseOrders: {
    list: (filters: PurchaseOrderFilters) => ['purchase-orders', 'list', filters] as const,
    detail: (id: string) => ['purchase-orders', 'detail', id] as const,
  },
  members: ['members'] as const,
}
