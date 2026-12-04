import type { Employee, Member, PurchaseOrder, User } from '../contracts'

const BASE = Date.UTC(2026, 0, 5, 8, 0, 0)
const MINUTE = 60_000

const iso = (offsetMinutes: number) => new Date(BASE + offsetMinutes * MINUTE).toISOString()

export const usersSeed: Array<User & { password: string }> = [
  {
    id: 'usr_1',
    name: '运营负责人',
    role: 'admin',
    email: 'ops.lead@acme-erp.test',
    password: 'Lead#Ops9x',
  },
  {
    id: 'usr_2',
    name: '审计只读',
    role: 'viewer',
    email: 'audit.ro@acme-erp.test',
    password: 'Audit#Ro48',
  },
]

export const membersSeed: Member[] = usersSeed.map(({ id, name, role }) => ({ id, name, role }))

/** 最小种子：后续 CRUD 模块再扩充 */
export const employeesSeed: Employee[] = [
  {
    id: 'emp_001',
    name: '王芳',
    email: 'wang.fang@example.com',
    department: 'engineering',
    title: '前端工程师',
    status: 'active',
    createdAt: iso(0),
    updatedAt: iso(0),
  },
  {
    id: 'emp_002',
    name: '赵强',
    email: 'zhao.qiang@example.com',
    department: 'ops',
    title: '采购专员',
    status: 'active',
    createdAt: iso(60),
    updatedAt: iso(60),
  },
]

export const purchaseOrdersSeed: PurchaseOrder[] = [
  {
    id: 'po_001',
    poNo: 'PO-20260105-0001',
    employeeId: 'emp_002',
    employee: { id: 'emp_002', name: '赵强' },
    amountCents: 128_000,
    status: 'draft',
    note: '办公耗材',
    createdAt: iso(120),
    updatedAt: iso(120),
  },
]
