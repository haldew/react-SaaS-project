# 需求追溯

每条规格需求（`openspec/`）都必须能被实现与测试定位。`pnpm run spec:validate` 会检查 ID 是否被测试引用，本表是人工可读版本。

CRUD 尚未实现：EMP / PO 目前以 `requirements.trace.test.ts` 的 `it.todo` 占位，模块提交后再替换为真实断言。

| ID      | 需求                                                    | 实现（现状）                                                                   | 测试（现状 / 规划）                                                           |
| ------- | ------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| EMP-01  | 员工列表关键词/部门/状态筛选 + 分页排序写入 URL         | 规划：`handlers/employees.ts`、`pages/employees/*`、`use-query-state`          | `requirements.trace.test.ts`（todo）；规划 `employees` 集成测 / e2e           |
| EMP-02  | 员工字段 Zod 校验与 422 字段映射                        | 骨架：`schema.ts` employee\*；规划 form / handler                              | `requirements.trace.test.ts`（todo）；规划 `contracts.test.ts` / BoundForm 测 |
| EMP-03  | 删除员工遇未取消采购单 → 409 `EMPLOYEE_HAS_ORDERS`      | 规划：employees handler                                                        | `requirements.trace.test.ts`（todo）；规划契约测                              |
| PO-01   | 采购单 `amountCents` 整数分；表单元→分                  | 骨架：`schema.ts` purchaseOrder\*；规划 Money 输入 / handler                   | `requirements.trace.test.ts`（todo）；规划 `contracts.test.ts` / 契约测       |
| PO-02   | 状态机合法边；approved 不可删 `PURCHASE_ORDER_APPROVED` | 骨架：transition schema；规划 handlers / UI 动作                               | `requirements.trace.test.ts`（todo）；规划契约测 / 集成测                     |
| AUTH-01 | 登录、会话保持与 401 失效                               | `modules/auth/*`、`app/guard.tsx`、`app/session.ts`、`kit/http/request.ts` | `requirements.trace.test.ts`、`request.test.ts`；规划 e2e                     |
| AUTH-02 | viewer 只读（隐藏写入口 + 写接口 403）                  | 角色模型与登录已有；写入口/写接口随 CRUD 补齐                                  | `requirements.trace.test.ts`（角色断言）；规划 UI / 契约 403                  |
| AUTH-03 | 403 不打断会话                                          | `kit/http/request.ts`（仅 401 触发 unauthorized）                           | `requirements.trace.test.ts`（403 不回调）；规划契约测                        |

## 活跃 change

| Change                    | 能力            | 状态                     |
| ------------------------- | --------------- | ------------------------ |
| `001-employee-crud`       | employees       | 进行中                   |
| `002-purchase-order-crud` | purchase-orders | 进行中                   |
| `003-rbac-readonly`       | auth            | 进行中（会话骨架已落地） |
