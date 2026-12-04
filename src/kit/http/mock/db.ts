import type { Employee, Member, PurchaseOrder, User } from '../contracts'
import { employeesSeed, membersSeed, purchaseOrdersSeed, usersSeed } from './seed'

export type MockDb = {
  employees: Employee[]
  purchaseOrders: PurchaseOrder[]
  members: Member[]
  users: Array<User & { password: string }>
  /** 每个自然日已发出的最大采购单序号；删除后不能回退复用 */
  purchaseOrderSequences: Record<string, number>
}

let db: MockDb | null = null

export function resetDb(): void {
  db = structuredClone({
    employees: employeesSeed,
    purchaseOrders: purchaseOrdersSeed,
    members: membersSeed,
    users: usersSeed,
    purchaseOrderSequences: {},
  })
}

export function getDb(): MockDb {
  if (!db) resetDb()
  return db as MockDb
}
