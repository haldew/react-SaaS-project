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
  {
    id: 'usr_3',
    name: '采购员',
    role: 'buyer',
    email: 'buyer.po@acme-erp.test',
    password: 'Buyer#Po27x',
  },
]

export const membersSeed: Member[] = usersSeed.map(({ id, name, role }) => ({ id, name, role }))

/**
 * 种子约定（契约测试依赖）：
 * - emp_003：有未取消采购单 → EMP-03 不可删
 * - emp_004：仅有 cancelled 或无单 → 可删
 * - emp_005 / emp_008：inactive → 建单 422 EMPLOYEE_INACTIVE
 */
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
  {
    id: 'emp_003',
    name: '李敏',
    email: 'li.min@example.com',
    department: 'finance',
    title: '财务经理',
    status: 'active',
    createdAt: iso(120),
    updatedAt: iso(120),
  },
  {
    id: 'emp_004',
    name: '陈静',
    email: 'chen.jing@example.com',
    department: 'hr',
    title: 'HRBP',
    status: 'active',
    createdAt: iso(180),
    updatedAt: iso(180),
  },
  {
    id: 'emp_005',
    name: '周伟',
    email: 'zhou.wei@example.com',
    department: 'other',
    title: '外包顾问',
    status: 'inactive',
    createdAt: iso(240),
    updatedAt: iso(240),
  },
  {
    id: 'emp_006',
    name: '刘洋',
    email: 'liu.yang@example.com',
    department: 'engineering',
    title: '后端工程师',
    status: 'active',
    createdAt: iso(300),
    updatedAt: iso(300),
  },
  {
    id: 'emp_007',
    name: '孙丽',
    email: 'sun.li@example.com',
    department: 'ops',
    title: '运营专员',
    status: 'active',
    createdAt: iso(360),
    updatedAt: iso(360),
  },
  {
    id: 'emp_008',
    name: '吴刚',
    email: 'wu.gang@example.com',
    department: 'finance',
    title: '会计',
    status: 'inactive',
    createdAt: iso(420),
    updatedAt: iso(420),
  },
]

function empRef(id: Employee['id']): PurchaseOrder['employee'] {
  const employee = employeesSeed.find((item) => item.id === id)
  if (!employee) throw new Error(`seed employee missing: ${id}`)
  return { id: employee.id, name: employee.name }
}

export const purchaseOrdersSeed: PurchaseOrder[] = [
  {
    id: 'po_001',
    poNo: 'PO-20260105-0001',
    employeeId: 'emp_003',
    employee: empRef('emp_003'),
    amountCents: 250_000,
    status: 'draft',
    note: '财务软件续费',
    createdAt: iso(480),
    updatedAt: iso(480),
  },
  {
    id: 'po_002',
    poNo: 'PO-20260105-0002',
    employeeId: 'emp_003',
    employee: empRef('emp_003'),
    amountCents: 88_000,
    status: 'submitted',
    note: '办公椅',
    createdAt: iso(540),
    updatedAt: iso(540),
  },
  {
    id: 'po_003',
    poNo: 'PO-20260106-0001',
    employeeId: 'emp_001',
    employee: empRef('emp_001'),
    amountCents: 1_280_000,
    status: 'approved',
    note: '显示器批量采购',
    createdAt: iso(600),
    updatedAt: iso(660),
  },
  {
    id: 'po_004',
    poNo: 'PO-20260106-0002',
    employeeId: 'emp_002',
    employee: empRef('emp_002'),
    amountCents: 45_000,
    status: 'rejected',
    note: '预算外文具',
    createdAt: iso(720),
    updatedAt: iso(780),
  },
  {
    id: 'po_005',
    poNo: 'PO-20260107-0001',
    employeeId: 'emp_004',
    employee: empRef('emp_004'),
    amountCents: 12_000,
    status: 'cancelled',
    note: '已取消的团建物资',
    createdAt: iso(840),
    updatedAt: iso(900),
  },
  {
    id: 'po_006',
    poNo: 'PO-20260107-0002',
    employeeId: 'emp_001',
    employee: empRef('emp_001'),
    amountCents: 320_000,
    status: 'draft',
    createdAt: iso(960),
    updatedAt: iso(960),
  },
  {
    id: 'po_007',
    poNo: 'PO-20260108-0001',
    employeeId: 'emp_002',
    employee: empRef('emp_002'),
    amountCents: 560_000,
    status: 'submitted',
    note: '仓储货架',
    createdAt: iso(1020),
    updatedAt: iso(1020),
  },
  {
    id: 'po_008',
    poNo: 'PO-20260108-0002',
    employeeId: 'emp_006',
    employee: empRef('emp_006'),
    amountCents: 990_000,
    status: 'approved',
    note: '服务器扩容',
    createdAt: iso(1080),
    updatedAt: iso(1140),
  },
  {
    id: 'po_009',
    poNo: 'PO-20260109-0001',
    employeeId: 'emp_007',
    employee: empRef('emp_007'),
    amountCents: 75_000,
    status: 'draft',
    createdAt: iso(1200),
    updatedAt: iso(1200),
  },
  {
    id: 'po_010',
    poNo: 'PO-20260109-0002',
    employeeId: 'emp_001',
    employee: empRef('emp_001'),
    amountCents: 18_500,
    status: 'cancelled',
    createdAt: iso(1260),
    updatedAt: iso(1320),
  },
  {
    id: 'po_011',
    poNo: 'PO-20260110-0001',
    employeeId: 'emp_002',
    employee: empRef('emp_002'),
    amountCents: 2_100_000,
    status: 'approved',
    note: '年框耗材',
    createdAt: iso(1380),
    updatedAt: iso(1440),
  },
]
