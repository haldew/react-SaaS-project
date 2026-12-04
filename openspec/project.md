# 采购协同台项目规格

## 1. 业务背景

一家企业服务公司需要内部**采购协同台**：运营维护员工档案，并由员工发起、跟进采购单。
金额按整数分存储；采购单有状态流转；系统有两个角色：运营负责人（admin）与审计只读（viewer）。
没有仪表盘、图表、多租户与真后端。

## 2. 角色与权限

| 能力                        | admin | viewer |
| --------------------------- | ----- | ------ |
| 登录、查看列表与详情        | ✅    | ✅     |
| 新建 / 编辑员工与采购单     | ✅    | ❌     |
| 删除员工与采购单            | ✅    | ❌     |
| 采购单状态流转              | ✅    | ❌     |
| 接口层校验（mock 同样生效） | 放行  | 403    |

权限必须在接口层（MSW handler）生效；前端隐藏写入口只是体验优化，不是唯一防线。

## 3. 领域模型

### Employee

| 字段                  | 类型       | 约束                                     |
| --------------------- | ---------- | ---------------------------------------- |
| id                    | string     | `emp_` 前缀，服务端生成                  |
| name                  | string     | trim 后 2–40 字，必填                    |
| email                 | string     | 合法邮箱，必填                           |
| department            | enum       | engineering / ops / finance / hr / other |
| title                 | string     | trim 后 1–40 字                          |
| status                | enum       | active / inactive                        |
| createdAt / updatedAt | ISO string | 服务端生成                               |

### PurchaseOrder

| 字段                  | 类型       | 约束                                                |
| --------------------- | ---------- | --------------------------------------------------- |
| id                    | string     | `po_` 前缀                                          |
| poNo                  | string     | `PO-YYYYMMDD-####`，唯一，服务端生成                |
| employeeId            | string     | 必须指向存在员工                                    |
| employee              | object     | 读模型快照 `{ id, name }`，员工改名时同步           |
| amountCents           | integer    | 1 – 100,000,000（整数分）                           |
| status                | enum       | draft / submitted / approved / rejected / cancelled |
| note                  | string?    | ≤ 200 字                                            |
| createdAt / updatedAt | ISO string | 服务端生成                                          |

## 4. 业务规则

1. 采购单状态只允许：`draft → submitted`、`submitted → approved|rejected|cancelled`；其余返回 409 `INVALID_TRANSITION`。
2. `approved` / `rejected` / `cancelled` 为终态，不可再流转。
3. `approved` 采购单不可删除（409 `PURCHASE_ORDER_APPROVED`），只能保留。
4. 编辑采购单不允许直接改 status，状态只能走 `POST /purchase-orders/:id/transition`。
5. 删除员工时，若存在**未取消**（非 `cancelled`）的采购单，返回 409 `EMPLOYEE_HAS_ORDERS`，并给出单数；不级联删除。
6. 给 `inactive` 员工建单返回 422 `EMPLOYEE_INACTIVE`。
7. 金额以整数分存储与传输，展示层格式化为元。

## 5. 非目标

仪表盘与图表、导出 Excel、附件、复杂 RBAC、i18n、暗色模式、列表虚拟滚动、富文本、多标签页、真后端与数据库、ProComponents、CRUD DSL。

## 6. 技术约定

- 前端：React 19 + Ant Design 6 + Vite + TanStack Query + Zod 4。
- 契约：Zod 为唯一来源，MSW handler 同契约实现。
- Mock：`VITE_API_MODE=mock` 默认；`http` 模式指向真实服务。
- 金额：`amountCents`；日期：ISO 8601 UTC 字符串，展示按本地时区。
