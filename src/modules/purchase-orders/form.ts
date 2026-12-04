import { request } from '@/kit/http/request'
import { employeeOptionsSchema, type PurchaseOrder } from '@/kit/http/contracts'
import type { FieldConfig, Option } from '@/kit/ui/bound-form/types'

export type PurchaseOrderFormValues = {
  employeeId: string
  amountCents: number
  note?: string
}

async function loadEmployees(keyword: string): Promise<Option[]> {
  const data = await request('/employees/options', employeeOptionsSchema, {
    query: { keyword: keyword || undefined },
  })
  return data.items.map((employee) => ({
    label: employee.status === 'inactive' ? `${employee.name}（已停用）` : employee.name,
    value: employee.id,
  }))
}

export function purchaseOrderFields(): FieldConfig<PurchaseOrderFormValues>[] {
  return [
    {
      kind: 'asyncSelect',
      name: 'employeeId',
      label: '员工',
      placeholder: '搜索员工姓名',
      required: true,
      load: loadEmployees,
      cacheKey: 'purchase-order-employee',
      minChars: 0,
    },
    { kind: 'money', name: 'amountCents', label: '金额', required: true },
    { kind: 'textarea', name: 'note', label: '备注', rows: 3 },
  ]
}

export function toEditValues(order: PurchaseOrder): PurchaseOrderFormValues {
  return {
    employeeId: order.employeeId,
    amountCents: order.amountCents,
    note: order.note,
  }
}
