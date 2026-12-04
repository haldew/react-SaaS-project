import { http } from 'msw'
import {
  canWritePurchaseOrders,
  purchaseOrderCreateSchema,
  purchaseOrderFiltersSchema,
  purchaseOrderPageSchema,
  purchaseOrderSchema,
  purchaseOrderTransitionBodySchema,
  purchaseOrderUpdateSchema,
  type PurchaseOrder,
} from '../../contracts'
import { getDb, type MockDb } from '../db'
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

const ALLOWED_TRANSITIONS: Record<PurchaseOrder['status'], PurchaseOrder['status'][]> = {
  draft: ['submitted'],
  submitted: ['approved', 'rejected', 'cancelled'],
  approved: [],
  rejected: [],
  cancelled: [],
}

function sortPurchaseOrders(items: PurchaseOrder[], sort: string): PurchaseOrder[] {
  const sorted = [...items]
  switch (sort) {
    case 'createdAt':
      return sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    case 'amountCents':
      return sorted.sort((a, b) => a.amountCents - b.amountCents)
    case '-amountCents':
      return sorted.sort((a, b) => b.amountCents - a.amountCents)
    default:
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
}

function findEmployee(employeeId: string) {
  return getDb().employees.find((employee) => employee.id === employeeId)
}

/**
 * 按自然日发号：取“已发出的最大值”和“现存单号最大值”中的较大者 + 1。
 * 只数现存单据会在删除后复用号码。
 */
function nextPoSequence(db: MockDb, day: string): number {
  const prefix = `PO-${day}-`
  const maxExisting = db.purchaseOrders.reduce((max, order) => {
    if (!order.poNo.startsWith(prefix)) return max
    const value = Number(order.poNo.slice(prefix.length))
    return Number.isFinite(value) ? Math.max(max, value) : max
  }, db.purchaseOrderSequences[day] ?? 0)

  const next = maxExisting + 1
  db.purchaseOrderSequences[day] = next
  return next
}

export const purchaseOrderHandlers = [
  http.get(`${API_PREFIX}/purchase-orders`, async ({ request }) => {
    await mockDelay()
    const params = Object.fromEntries(new URL(request.url).searchParams)
    const parsed = purchaseOrderFiltersSchema.safeParse(params)
    if (!parsed.success) {
      return fail(400, 'VALIDATION_ERROR', '筛选参数不合法', { fields: zodFields(parsed.error) })
    }
    const { page, pageSize, keyword, status, employeeId, sort } = parsed.data
    const filtered = getDb().purchaseOrders.filter((order) => {
      if (status && order.status !== status) return false
      if (employeeId && order.employeeId !== employeeId) return false
      if (keyword && !`${order.poNo}${order.employee.name}`.includes(keyword)) return false
      return true
    })
    const sorted = sortPurchaseOrders(filtered, sort)
    const start = (page - 1) * pageSize
    return json(
      purchaseOrderPageSchema.parse({
        items: sorted.slice(start, start + pageSize),
        total: sorted.length,
        page,
        pageSize,
      }),
    )
  }),

  http.get(`${API_PREFIX}/purchase-orders/:id`, async ({ params }) => {
    await mockDelay()
    const order = getDb().purchaseOrders.find((item) => item.id === params.id)
    if (!order) return fail(404, 'NOT_FOUND', '采购单不存在')
    return json(purchaseOrderSchema.parse(order))
  }),

  http.post(`${API_PREFIX}/purchase-orders`, async ({ request }) => {
    await mockDelay()
    const user = currentUser(request)
    if (!user) return unauthorized()
    if (!canWritePurchaseOrders(user.role)) return forbidden()

    const parsed = purchaseOrderCreateSchema.safeParse(await readJson(request))
    if (!parsed.success) {
      return fail(422, 'VALIDATION_ERROR', '表单校验失败', { fields: zodFields(parsed.error) })
    }
    const employee = findEmployee(parsed.data.employeeId)
    if (!employee) {
      return fail(422, 'VALIDATION_ERROR', '员工不存在', { fields: { employeeId: '员工不存在' } })
    }
    if (employee.status !== 'active') {
      return fail(422, 'EMPLOYEE_INACTIVE', '该员工已停用，不能新建采购单', {
        fields: { employeeId: '该员工已停用，不能新建采购单' },
      })
    }

    const db = getDb()
    const now = new Date().toISOString()
    const day = now.slice(0, 10).replace(/-/g, '')
    const sequence = nextPoSequence(db, day)
    const order: PurchaseOrder = {
      id: nextId(
        'po_',
        db.purchaseOrders.map((item) => item.id),
      ),
      poNo: `PO-${day}-${String(sequence).padStart(4, '0')}`,
      employeeId: employee.id,
      employee: { id: employee.id, name: employee.name },
      amountCents: parsed.data.amountCents,
      status: 'draft',
      note: parsed.data.note,
      createdAt: now,
      updatedAt: now,
    }
    db.purchaseOrders.unshift(order)
    return json(purchaseOrderSchema.parse(order), 201)
  }),

  http.patch(`${API_PREFIX}/purchase-orders/:id`, async ({ params, request }) => {
    await mockDelay()
    const user = currentUser(request)
    if (!user) return unauthorized()
    if (!canWritePurchaseOrders(user.role)) return forbidden()

    const db = getDb()
    const index = db.purchaseOrders.findIndex((item) => item.id === params.id)
    if (index < 0) return fail(404, 'NOT_FOUND', '采购单不存在')

    const parsed = purchaseOrderUpdateSchema.safeParse(await readJson(request))
    if (!parsed.success) {
      return fail(422, 'VALIDATION_ERROR', '表单校验失败', { fields: zodFields(parsed.error) })
    }
    const current = db.purchaseOrders[index]
    if (parsed.data.updatedAt !== current.updatedAt) {
      return fail(409, 'STALE_WRITE', '数据已被其他人修改，请刷新后重试')
    }
    if (
      current.status === 'approved' ||
      current.status === 'rejected' ||
      current.status === 'cancelled'
    ) {
      return fail(409, 'CONFLICT', '终态采购单不可编辑')
    }

    const { updatedAt: _ignored, employeeId, ...changes } = parsed.data
    let employee = current.employee
    if (employeeId && employeeId !== current.employeeId) {
      const target = findEmployee(employeeId)
      if (!target) {
        return fail(422, 'VALIDATION_ERROR', '员工不存在', { fields: { employeeId: '员工不存在' } })
      }
      if (target.status !== 'active') {
        return fail(422, 'EMPLOYEE_INACTIVE', '该员工已停用，不能关联采购单', {
          fields: { employeeId: '该员工已停用，不能关联采购单' },
        })
      }
      employee = { id: target.id, name: target.name }
    }

    const next: PurchaseOrder = {
      ...current,
      ...changes,
      employeeId: employee.id,
      employee,
      updatedAt: new Date().toISOString(),
    }
    db.purchaseOrders[index] = next
    return json(purchaseOrderSchema.parse(next))
  }),

  http.delete(`${API_PREFIX}/purchase-orders/:id`, async ({ params, request }) => {
    await mockDelay()
    const user = currentUser(request)
    if (!user) return unauthorized()
    if (!canWritePurchaseOrders(user.role)) return forbidden()

    const db = getDb()
    const index = db.purchaseOrders.findIndex((item) => item.id === params.id)
    if (index < 0) return fail(404, 'NOT_FOUND', '采购单不存在')
    if (db.purchaseOrders[index].status === 'approved') {
      return fail(409, 'PURCHASE_ORDER_APPROVED', '已批准的采购单不可删除')
    }
    db.purchaseOrders.splice(index, 1)
    return noContent()
  }),

  http.post(`${API_PREFIX}/purchase-orders/:id/transition`, async ({ params, request }) => {
    await mockDelay()
    const user = currentUser(request)
    if (!user) return unauthorized()
    if (!canWritePurchaseOrders(user.role)) return forbidden()

    const parsed = purchaseOrderTransitionBodySchema.safeParse(await readJson(request))
    if (!parsed.success) {
      return fail(422, 'VALIDATION_ERROR', '状态参数不合法', { fields: zodFields(parsed.error) })
    }
    const db = getDb()
    const index = db.purchaseOrders.findIndex((item) => item.id === params.id)
    if (index < 0) return fail(404, 'NOT_FOUND', '采购单不存在')

    const current = db.purchaseOrders[index]
    if (!ALLOWED_TRANSITIONS[current.status].includes(parsed.data.to)) {
      return fail(409, 'INVALID_TRANSITION', `采购单当前状态（${current.status}）不允许该操作`)
    }
    const next: PurchaseOrder = {
      ...current,
      status: parsed.data.to,
      updatedAt: new Date().toISOString(),
    }
    db.purchaseOrders[index] = next
    return json(purchaseOrderSchema.parse(next))
  }),
]
