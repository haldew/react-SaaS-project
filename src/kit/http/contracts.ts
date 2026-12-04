import { z } from 'zod'

/** ---------- 通用 ---------- */

export const API_ERROR_CODES = [
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'INVALID_TRANSITION',
  'EMPLOYEE_HAS_ORDERS',
  'EMPLOYEE_INACTIVE',
  'PURCHASE_ORDER_APPROVED',
  'STALE_WRITE',
  'INTERNAL',
] as const

export const apiErrorSchema = z.object({
  code: z.enum(API_ERROR_CODES),
  message: z.string(),
  fields: z.record(z.string(), z.string()).optional(),
  details: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
})

export type ApiErrorBody = z.infer<typeof apiErrorSchema>

export const pageSchema = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    items: z.array(item),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
  })

export type Page<T> = { items: T[]; total: number; page: number; pageSize: number }

const isoDateTime = z.iso.datetime()
const trimmed = z.string().trim()

/** ---------- 员工（骨架，后续模块补全 CRUD） ---------- */

export const employeeStatusSchema = z.enum(['active', 'inactive'], {
  error: '请选择状态',
})

export const employeeDepartmentSchema = z.enum(['engineering', 'ops', 'finance', 'hr', 'other'], {
  error: '请选择部门',
})

export const employeeSchema = z.object({
  id: z.string().startsWith('emp_'),
  name: trimmed.min(2, '姓名至少 2 个字').max(40, '姓名最多 40 个字'),
  email: z.email('邮箱格式不正确'),
  department: employeeDepartmentSchema,
  title: trimmed.min(1, '请填写职位').max(40, '职位最多 40 个字'),
  status: employeeStatusSchema,
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
})

export type Employee = z.infer<typeof employeeSchema>

export const employeeCreateSchema = employeeSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export type EmployeeCreate = z.infer<typeof employeeCreateSchema>

/** PATCH：undefined = 未提供；updatedAt 做乐观锁 */
export const employeeUpdateSchema = employeeCreateSchema.partial().extend({
  updatedAt: isoDateTime,
})

export type EmployeeUpdate = z.infer<typeof employeeUpdateSchema>

export const employeeFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: trimmed.max(50).optional(),
  department: employeeDepartmentSchema.optional(),
  status: employeeStatusSchema.optional(),
  sort: z.enum(['-createdAt', 'createdAt', 'name', '-name']).default('-createdAt'),
})

export type EmployeeFilters = z.infer<typeof employeeFiltersSchema>

export const EMPLOYEE_DEFAULT_FILTERS: EmployeeFilters = {
  page: 1,
  pageSize: 10,
  sort: '-createdAt',
}

export const employeePageSchema = pageSchema(employeeSchema)

export const employeeOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: employeeStatusSchema,
})

export const employeeOptionsSchema = z.object({ items: z.array(employeeOptionSchema) })

/** ---------- 采购单（骨架，后续模块补全 CRUD） ---------- */

export const purchaseOrderStatusSchema = z.enum([
  'draft',
  'submitted',
  'approved',
  'rejected',
  'cancelled',
])

export const purchaseOrderTransitionSchema = z.enum([
  'submitted',
  'approved',
  'rejected',
  'cancelled',
])

export const purchaseOrderSchema = z.object({
  id: z.string().startsWith('po_'),
  poNo: z.string().regex(/^PO-\d{8}-\d{4}$/),
  employeeId: z.string().startsWith('emp_'),
  /** 列表读模型：避免前端为每行再查员工 */
  employee: z.object({ id: z.string(), name: z.string() }),
  amountCents: z.number().int().min(1).max(100_000_000),
  status: purchaseOrderStatusSchema,
  note: trimmed.max(200, '备注最多 200 字').optional(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
})

export type PurchaseOrder = z.infer<typeof purchaseOrderSchema>

export const purchaseOrderCreateSchema = z.object({
  employeeId: z.string({ error: '请选择员工' }).startsWith('emp_', '请选择员工'),
  amountCents: z
    .number({ error: '请输入金额' })
    .int('金额必须是整数分')
    .min(1, '金额必须大于 0')
    .max(100_000_000, '金额不能超过 1,000,000 元'),
  note: trimmed.max(200, '备注最多 200 字').optional(),
})

export type PurchaseOrderCreate = z.infer<typeof purchaseOrderCreateSchema>

/** 不含 status：状态只能走 transition 接口；允许 note / amountCents / employeeId */
export const purchaseOrderUpdateSchema = purchaseOrderCreateSchema.partial().extend({
  updatedAt: isoDateTime,
})

export type PurchaseOrderUpdate = z.infer<typeof purchaseOrderUpdateSchema>

export const purchaseOrderFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: trimmed.max(50).optional(),
  status: purchaseOrderStatusSchema.optional(),
  employeeId: z.string().optional(),
  sort: z.enum(['-createdAt', 'createdAt', '-amountCents', 'amountCents']).default('-createdAt'),
})

export type PurchaseOrderFilters = z.infer<typeof purchaseOrderFiltersSchema>

export const PURCHASE_ORDER_DEFAULT_FILTERS: PurchaseOrderFilters = {
  page: 1,
  pageSize: 10,
  sort: '-createdAt',
}

export const purchaseOrderPageSchema = pageSchema(purchaseOrderSchema)

export const purchaseOrderTransitionBodySchema = z.object({
  to: purchaseOrderTransitionSchema,
})

/** ---------- 成员与鉴权 ---------- */

export const roleSchema = z.enum(['admin', 'buyer', 'viewer'])
export type Role = z.infer<typeof roleSchema>

/** 员工写：仅运营负责人 */
export function canWriteEmployees(role: Role | undefined): boolean {
  return role === 'admin'
}

/** 采购单写：运营负责人 + 采购员 */
export function canWritePurchaseOrders(role: Role | undefined): boolean {
  return role === 'admin' || role === 'buyer'
}


export const memberSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: roleSchema,
})

export const membersResponseSchema = z.object({ items: z.array(memberSchema) })

export type Member = z.infer<typeof memberSchema>

export const userSchema = memberSchema.extend({
  email: z.email(),
})

export type User = z.infer<typeof userSchema>

export const loginBodySchema = z.object({
  email: z.string().trim().min(1, '请输入邮箱').email('邮箱格式不正确'),
  password: z.string().min(1, '请输入密码'),
})

export const loginResponseSchema = z.object({
  token: z.string(),
  user: userSchema,
})

export type LoginResponse = z.infer<typeof loginResponseSchema>

export const meResponseSchema = z.object({ user: userSchema })

export const healthSchema = z.object({
  ok: z.literal(true),
  service: z.string(),
})
