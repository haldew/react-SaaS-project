import { http } from 'msw'
import {
  canWriteEmployees,
  employeeCreateSchema,
  employeeFiltersSchema,
  employeeOptionsSchema,
  employeePageSchema,
  employeeSchema,
  employeeUpdateSchema,
  type Employee,
} from '../../contracts'
import { getDb } from '../db'
import {
  API_PREFIX,
  currentUser,
  fail,
  forbidden,
  json,
  mockDelay,
  nextId,
  noContent,
  readJson,
  unauthorized,
  zodFields,
} from '../helpers'

function sortEmployees(items: Employee[], sort: string): Employee[] {
  const sorted = [...items]
  switch (sort) {
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
    case '-name':
      return sorted.sort((a, b) => b.name.localeCompare(a.name, 'zh-CN'))
    case 'createdAt':
      return sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    default:
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
}

export const employeeHandlers = [
  http.get(`${API_PREFIX}/employees`, async ({ request }) => {
    await mockDelay()
    const params = Object.fromEntries(new URL(request.url).searchParams)
    const parsed = employeeFiltersSchema.safeParse(params)
    if (!parsed.success) {
      return fail(400, 'VALIDATION_ERROR', '筛选参数不合法', { fields: zodFields(parsed.error) })
    }
    const { page, pageSize, keyword, department, status, sort } = parsed.data
    const filtered = getDb().employees.filter((employee) => {
      if (keyword && !employee.name.includes(keyword)) return false
      if (department && employee.department !== department) return false
      if (status && employee.status !== status) return false
      return true
    })
    const sorted = sortEmployees(filtered, sort)
    const start = (page - 1) * pageSize
    return json(
      employeePageSchema.parse({
        items: sorted.slice(start, start + pageSize),
        total: sorted.length,
        page,
        pageSize,
      }),
    )
  }),

  http.get(`${API_PREFIX}/employees/options`, async ({ request }) => {
    await mockDelay()
    const keyword = new URL(request.url).searchParams.get('keyword')?.trim() ?? ''
    const items = getDb()
      .employees.filter((employee) => (keyword ? employee.name.includes(keyword) : true))
      .slice(0, 20)
      .map((employee) => ({ id: employee.id, name: employee.name, status: employee.status }))
    return json(employeeOptionsSchema.parse({ items }))
  }),

  http.get(`${API_PREFIX}/employees/:id`, async ({ params }) => {
    await mockDelay()
    const employee = getDb().employees.find((item) => item.id === params.id)
    if (!employee) return fail(404, 'NOT_FOUND', '员工不存在')
    return json(employeeSchema.parse(employee))
  }),

  http.post(`${API_PREFIX}/employees`, async ({ request }) => {
    await mockDelay()
    const user = currentUser(request)
    if (!user) return unauthorized()
    if (!canWriteEmployees(user.role)) return forbidden()

    const parsed = employeeCreateSchema.safeParse(await readJson(request))
    if (!parsed.success) {
      return fail(422, 'VALIDATION_ERROR', '表单校验失败', { fields: zodFields(parsed.error) })
    }
    const db = getDb()
    const now = new Date().toISOString()
    const employee: Employee = {
      id: nextId(
        'emp_',
        db.employees.map((item) => item.id),
      ),
      ...parsed.data,
      createdAt: now,
      updatedAt: now,
    }
    db.employees.unshift(employee)
    return json(employeeSchema.parse(employee), 201)
  }),

  http.patch(`${API_PREFIX}/employees/:id`, async ({ params, request }) => {
    await mockDelay()
    const user = currentUser(request)
    if (!user) return unauthorized()
    if (!canWriteEmployees(user.role)) return forbidden()

    const db = getDb()
    const index = db.employees.findIndex((item) => item.id === params.id)
    if (index < 0) return fail(404, 'NOT_FOUND', '员工不存在')

    const parsed = employeeUpdateSchema.safeParse(await readJson(request))
    if (!parsed.success) {
      return fail(422, 'VALIDATION_ERROR', '表单校验失败', { fields: zodFields(parsed.error) })
    }
    const current = db.employees[index]
    if (parsed.data.updatedAt !== current.updatedAt) {
      return fail(409, 'STALE_WRITE', '数据已被其他人修改，请刷新后重试')
    }

    const { updatedAt: _ignored, ...changes } = parsed.data
    const next: Employee = {
      ...current,
      ...changes,
      updatedAt: new Date().toISOString(),
    }
    db.employees[index] = next

    // 采购单列表读模型内嵌员工名，改名时同步
    if (next.name !== current.name) {
      for (const order of db.purchaseOrders) {
        if (order.employeeId === next.id) {
          order.employee = { id: next.id, name: next.name }
        }
      }
    }
    return json(employeeSchema.parse(next))
  }),

  http.delete(`${API_PREFIX}/employees/:id`, async ({ params, request }) => {
    await mockDelay()
    const user = currentUser(request)
    if (!user) return unauthorized()
    if (!canWriteEmployees(user.role)) return forbidden()

    const db = getDb()
    const index = db.employees.findIndex((item) => item.id === params.id)
    if (index < 0) return fail(404, 'NOT_FOUND', '员工不存在')

    const openOrderCount = db.purchaseOrders.filter(
      (order) => order.employeeId === params.id && order.status !== 'cancelled',
    ).length
    if (openOrderCount > 0) {
      return fail(
        409,
        'EMPLOYEE_HAS_ORDERS',
        `该员工有 ${openOrderCount} 张未取消的采购单，不能删除`,
        { details: { orderCount: openOrderCount } },
      )
    }
    db.employees.splice(index, 1)
    return noContent()
  }),
]
