# 03 API 契约与 MSW

## 1. 原则

1. **一份真相**：`src/kit/http/contracts.ts` 的 Zod 是唯一来源；类型、MSW 校验、后续 OpenAPI、契约测试都从它派生。
2. **唯一出口**：业务只调 `modules/*/api.ts` → `kit/http/request.ts`。组件里 `fetch`/`axios` 为 lint 错误。
3. **Mock 在网络层**：MSW 拦截 `/api/*`；切真后端只改 `VITE_API_MODE` / base URL。
4. **顺序**：改 schema → 改 handler → 补测试 → 再写 UI。
5. **版本**：Zod 4（`z.email()`、`z.iso.datetime()` 等顶层 API）。

## 2. 通用约定

- 成功：`200` / `201` 创建 / `204` 删除无 body。
- 失败：`401` 未登录、`403` 无权限、`404`、`409` 业务冲突、`422` 字段校验（`fields` 映射）、`500` 未预期。
- 列表统一 `page` / `pageSize` / `keyword?` / `sort`；`-field` 表示降序。
- 时间 ISO UTC；金额整数分。

错误码（与 schema 一致）：`VALIDATION_ERROR`、`UNAUTHORIZED`、`FORBIDDEN`、`NOT_FOUND`、`CONFLICT`、`INVALID_TRANSITION`、`EMPLOYEE_HAS_ORDERS`、`EMPLOYEE_INACTIVE`、`PURCHASE_ORDER_APPROVED`、`STALE_WRITE`、`INTERNAL`。

## 3. 端点草图

### Auth（已落地）

| Method | Path               | 说明                          |
| ------ | ------------------ | ----------------------------- |
| POST   | `/api/auth/login`  | `{ email, password }` → token |
| GET    | `/api/auth/me`     | 当前用户                      |
| POST   | `/api/auth/logout` | 204                           |

### Employees（handler + 列表/抽屉 UI 已落地；无独立详情路由）

| Method | Path                     | 说明                                       |
| ------ | ------------------------ | ------------------------------------------ |
| GET    | `/api/employees`         | 筛选：keyword/department/status/sort/分页  |
| POST   | `/api/employees`         | 创建；422 字段错误                         |
| GET    | `/api/employees/:id`     | 详情                                       |
| PATCH  | `/api/employees/:id`     | 更新；可选乐观锁 `updatedAt`               |
| DELETE | `/api/employees/:id`     | 有未取消采购单 → 409 `EMPLOYEE_HAS_ORDERS` |
| GET    | `/api/employees/options` | 采购单申请人异步下拉                       |

### Purchase Orders（handler + 列表/抽屉 UI 已落地；无独立详情路由）

| Method | Path                                  | 说明                                        |
| ------ | ------------------------------------- | ------------------------------------------- |
| GET    | `/api/purchase-orders`                | 筛选：keyword/status/employeeId/sort/分页   |
| POST   | `/api/purchase-orders`                | 创建；金额分；inactive 员工 → 422           |
| GET    | `/api/purchase-orders/:id`            | 详情（含 employee 快照）                    |
| PATCH  | `/api/purchase-orders/:id`            | 更新草稿字段；不含 status                   |
| DELETE | `/api/purchase-orders/:id`            | approved → 409 `PURCHASE_ORDER_APPROVED`    |
| POST   | `/api/purchase-orders/:id/transition` | `{ to }`；非法边 → 409 `INVALID_TRANSITION` |

列表读模型：采购单响应内联 `employee: { id, name }`，避免 N+1。

### 其它

| Method | Path          | 说明         |
| ------ | ------------- | ------------ |
| GET    | `/api/health` | 探针（已有） |

## 4. 当前实现诚实说明

- **已有**：`contracts.ts` 中员工/采购单/鉴权 Zod（含 update）；auth / health / employees / purchase-orders 的 MSW handler；`http-contract.test.ts` + `routes.test.ts`；员工 / 采购单列表与表单页。
- **未有**：OpenAPI 导出、独立 HTTP 演示服务。Playwright e2e 已接（独立于 verify）。
- 细节字段以仓库内 `contracts.ts` 为准；本文是端点与错误语义草图。
