# 规格 ↔ 实现对照

OpenSpec 里的稳定需求 ID，应能指到代码与测试。机器侧由 `pnpm run spec:validate`（及 verify 中的 `spec` 步）检查「ID 是否被测试引用」；本表给人扫读。

| ID      | 要保证的行为                                                       | 实现落点                                                       | 测试落点                                                                                                                                             |
| ------- | ------------------------------------------------------------------ | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| EMP-01  | 员工列表：关键词/部门/状态 + 分页排序进 URL                        | `pages/employees`、`useQueryState`、Mock handlers              | `employees.test.tsx`、`use-query-state.test.tsx`、`http-contract.test.ts`、`e2e/employees.spec.ts`                                                   |
| EMP-02  | 员工字段 Zod + 422 映射                                            | `contracts.ts`、employees handler、`BoundForm`                 | `contracts.test.ts`、`http-contract.test.ts`、`BoundForm.test.tsx`、`employees.test.tsx`、`e2e/employees.spec.ts`                                    |
| EMP-03  | 有未取消采购单时删员工 → `EMPLOYEE_HAS_ORDERS`                     | `handlers/employees.ts`、员工列表删除确认                      | `http-contract.test.ts`、`employees.test.tsx`、`e2e/employees.spec.ts`                                                                               |
| PO-01   | `amountCents`；表单元↔分                                           | schema、handlers、`YuanField`/`FenDisplay`、采购单表单         | `contracts.test.ts`、`http-contract.test.ts`、`YuanField.test.tsx`、`text-format.test.ts`、`purchase-orders.test.tsx`、`e2e/purchase-orders.spec.ts` |
| PO-02   | 合法状态边；非法边提示；`approved` 不可删                          | transition/delete、列表状态动作                                | `http-contract.test.ts`、`purchase-orders.test.tsx`、`e2e/purchase-orders.spec.ts`                                                                   |
| AUTH-01 | 登录、会话、401 失效                                               | auth module、`guard`/`session`、`client`                       | session/hooks/login/guard/client/contract 等；`e2e/auth.spec.ts`                                                                                     |
| AUTH-02 | 三角色矩阵（admin 全写；buyer 员工只读/采购单可写；viewer 全只读） | `useCanWriteEmployees` / `useCanWritePurchaseOrders`、Mock 403 | `contracts.test.ts`、`hooks.test.tsx`、`employees.test.tsx`、`purchase-orders.test.tsx`、`http-contract.test.ts`、`e2e/auth.spec.ts`                 |
| AUTH-03 | 403 不清会话                                                       | request forbidden 处理 + toast bridge                          | `request.test.ts`、`requirements.trace.test.ts`、`http-contract.test.ts`、`e2e/auth.spec.ts`                                                         |

## 已归档的 change

| Change                    | 归档目录                                    | 域              | 备注                                                                                                    |
| ------------------------- | ------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------- |
| `001-employee-crud`       | `openspec/changes/archive/2026-12-05-001-…` | employees       | 列表/表单/删除冲突；e2e 覆盖 EMP-01 / EMP-02 / EMP-03                                                   |
| `002-purchase-order-crud` | `openspec/changes/archive/2026-12-05-002-…` | purchase-orders | 列表/金额分/状态流转；e2e 覆盖 PO-01 / PO-02 / PO-02b / inactive                                        |
| `003-rbac-readonly`       | `openspec/changes/archive/2026-12-05-003-…` | auth            | 会话/守卫/只读裁剪；e2e 覆盖 AUTH-01..03 + 未登录跳转；buyer 扩展旁注见同目录 `NOTE-buyer-extension.md` |

当前生效规格在 `openspec/specs/`（含 AUTH-02 三角色矩阵）；无进行中的 active change。
