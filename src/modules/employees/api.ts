import { request, requestVoid } from '@/kit/http/request'
import {
  employeeOptionsSchema,
  employeePageSchema,
  employeeSchema,
  type Employee,
  type EmployeeCreate,
  type EmployeeFilters,
  type EmployeeUpdate,
} from '@/kit/http/contracts'

export const employeesApi = {
  list: (filters: EmployeeFilters, signal?: AbortSignal) =>
    request('/employees', employeePageSchema, { query: filters, signal }),

  get: (id: string) => request(`/employees/${encodeURIComponent(id)}`, employeeSchema),

  create: (input: EmployeeCreate) =>
    request('/employees', employeeSchema, { method: 'POST', body: input }),

  update: (id: string, input: EmployeeUpdate) =>
    request(`/employees/${encodeURIComponent(id)}`, employeeSchema, {
      method: 'PATCH',
      body: input,
    }),

  remove: (id: string) => requestVoid(`/employees/${encodeURIComponent(id)}`),

  options: async (keyword: string) => {
    const data = await request('/employees/options', employeeOptionsSchema, {
      query: { keyword: keyword || undefined },
    })
    return data.items.map((employee) => ({
      label: employee.name,
      value: employee.id,
    }))
  },
}

export type { Employee }
