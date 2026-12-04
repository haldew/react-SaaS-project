# 采购协同台 · 项目规格

## 开场：一张采购单怎么走完

周一，运营负责人给在职员工建档；采购员跟采购单（金额以「分」进系统）。单子从草稿提交，再被批准、驳回或取消——不能从终态魔术跳回。审计只读账号可以盯着列表，但改不了任何一行；采购员能管单但不能改员工档案；前后端（含 MSW）都要按矩阵拒绝。  
这就是本仓库要讲清楚的故事。没有看板图表、没有多租户、没有真数据库进程。

---

## 明确不做

仪表盘与图表、Excel 导出、附件、字段级 ACL / 自定义角色、i18n、暗色模式、列表虚拟滚动、富文本、多标签页、真实后端与数据库、`@ant-design/pro-components`、配置驱动 CRUD DSL。

---

## 技术约定（实现必须遵守）

- 前端：React 19 + Ant Design 6 + Vite + TanStack Query + Zod 4。
- 契约：Zod 为唯一来源；MSW handler 按同一契约实现。
- Mock：默认 `VITE_API_MODE=mock`；`http` 指向真实服务。
- 金额字段名：`amountCents`（整数分）；日期：ISO 8601 UTC，展示转本地时区。

---

## 角色矩阵

| 能力                     | 运营负责人 admin | 采购员 buyer             | 审计只读 viewer |
| ------------------------ | ---------------- | ------------------------ | --------------- |
| 登录、看列表与详情       | ✅               | ✅                       | ✅              |
| 新建 / 编辑 / 删除员工   | ✅               | ❌                       | ❌              |
| 新建 / 编辑 / 删除采购单 | ✅               | ✅                       | ❌              |
| 采购单状态流转           | ✅               | ✅                       | ❌              |
| 接口层（Mock 同等）      | 放行写操作       | 员工写 403；采购单写放行 | 写操作 403      |

前端隐藏按钮只是体验；**接口层拒绝才是权限真相**。

---

## 实体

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

---

## 不变式（业务规则）

1. 合法流转边：`draft → submitted`，`submitted → approved | rejected | cancelled`；其它边 → `409 INVALID_TRANSITION`。
2. `approved` / `rejected` / `cancelled` 为终态，禁止再流转。
3. `approved` 采购单不可删除 → `409 PURCHASE_ORDER_APPROVED`。
4. 编辑载荷不得直接改 `status`；只走 `POST /purchase-orders/:id/transition`。
5. 删除员工时若存在**未取消**采购单 → `409 EMPLOYEE_HAS_ORDERS`（带单数），不级联删单。
6. 为 `inactive` 员工建单 → `422 EMPLOYEE_INACTIVE`。
7. 金额以整数分存储与传输；UI 展示为元。
