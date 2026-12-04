import type { Employee, Member, PurchaseOrder, User } from '../contracts'
import { employeesSeed, membersSeed, purchaseOrdersSeed, usersSeed } from './seed'

export type MockDb = {
  employees: Employee[]
  purchaseOrders: PurchaseOrder[]
  members: Member[]
  users: Array<User & { password: string }>
}

let db: MockDb | null = null

export function resetDb(): void {
  db = structuredClone({
    employees: employeesSeed,
    purchaseOrders: purchaseOrdersSeed,
    members: membersSeed,
    users: usersSeed,
  })
}

export function getDb(): MockDb {
  if (!db) resetDb()
  return db as MockDb
}
