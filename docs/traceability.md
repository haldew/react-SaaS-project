# 需求追溯

每条规格需求（`openspec/`）都必须能被实现与测试定位。`pnpm run spec:validate` 会检查 ID 是否被测试引用，本表是人工可读版本。

| ID      | 需求                                                    | 实现（现状）                                                                   | 测试（现状）                                                                                                                  |
| ------- | ------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| EMP-01  | 员工列表关键词/部门/状态筛选 + 分页排序写入 URL         | Mock：`handlers/employees.ts`；URL 写入 UI 待补                                | `http-contract.test.ts`（筛选/分页）；URL 集成测 / e2e 规划中                                                                 |
| EMP-02  | 员工字段 Zod 校验与 422 字段映射                        | `schema.ts` employee\*；`handlers/employees.ts`；`BoundForm` 422 回填          | `contracts.test.ts`、`http-contract.test.ts`、`BoundForm.test.tsx`                                                            |
| EMP-03  | 删除员工遇未取消采购单 → 409 `EMPLOYEE_HAS_ORDERS`      | `handlers/employees.ts`                                                        | `http-contract.test.ts`                                                                                                       |
| PO-01   | 采购单 `amountCents` 整数分；表单元→分                  | `schema.ts`；`handlers/purchase-orders.ts`；`YuanField` / `FenDisplay`         | `contracts.test.ts`、`http-contract.test.ts`、`YuanField.test.tsx`、`text-format.test.ts`                                     |
| PO-02   | 状态机合法边；approved 不可删 `PURCHASE_ORDER_APPROVED` | `handlers/purchase-orders.ts` transition / delete                              | `http-contract.test.ts`；UI 动作测规划中                                                                                      |
| AUTH-01 | 登录、会话保持与 401 失效                               | `modules/auth/*`、`app/guard.tsx`、`app/session.ts`、`kit/http/request.ts` | `session.test.ts`、`hooks.test.tsx`、`login.test.tsx`、`guard.test.tsx`、`request.test.ts`、`http-contract.test.ts`；e2e 规划 |
| AUTH-02 | viewer 只读（隐藏写入口 + 写接口 403）                  | `useCanWrite` + 占位页裁剪；`RequireRole`；Mock 写接口 403                     | `employees.test.tsx`、`purchase-orders.test.tsx`、`guard.test.tsx`、`http-contract.test.ts`                                   |
| AUTH-03 | 403 不打断会话                                          | `client` forbidden handler + `ForbiddenToastBridge`（toast 不清会话）          | `request.test.ts`、`requirements.trace.test.ts`、`http-contract.test.ts`                                                      |

## 活跃 change

| Change                    | 能力            | 状态                                         |
| ------------------------- | --------------- | -------------------------------------------- |
| `001-employee-crud`       | employees       | 进行中（契约+Mock 已落地）                   |
| `002-purchase-order-crud` | purchase-orders | 进行中（契约+Mock 已落地）                   |
| `003-rbac-readonly`       | auth            | 进行中（会话/守卫/只读裁剪已落地；e2e 规划） |
