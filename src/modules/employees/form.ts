import type { EmployeeCreate } from '@/kit/http/contracts'
import type { FieldConfig } from '@/kit/ui/bound-form/types'
import { DEPARTMENT_OPTIONS, STATUS_OPTIONS } from './constants'

export type EmployeeFormValues = EmployeeCreate

export function employeeFields(): FieldConfig<EmployeeFormValues>[] {
  return [
    {
      kind: 'text',
      name: 'name',
      label: '姓名',
      placeholder: '例如：王芳',
      required: true,
    },
    {
      kind: 'text',
      name: 'email',
      label: '邮箱',
      placeholder: 'name@example.com',
      required: true,
    },
    {
      kind: 'select',
      name: 'department',
      label: '部门',
      options: DEPARTMENT_OPTIONS,
      required: true,
      placeholder: '请选择部门',
    },
    {
      kind: 'text',
      name: 'title',
      label: '职位',
      placeholder: '例如：前端工程师',
      required: true,
    },
    {
      kind: 'select',
      name: 'status',
      label: '状态',
      options: STATUS_OPTIONS,
      required: true,
      placeholder: '请选择状态',
    },
  ]
}

export function toEditValues(employee: EmployeeFormValues): EmployeeFormValues {
  return {
    name: employee.name,
    email: employee.email,
    department: employee.department,
    title: employee.title,
    status: employee.status,
  }
}
