# 01 业务范围与验收

## 1. 一句话

内部采购协同台：维护**员工**档案，并由员工发起**采购单**；金额按分存储；采购单有状态流转；只读角色不能写。

选它的理由：员工与采购单是 1:N，能同时覆盖列表 URL 状态、关联删除约束、金额整数分、状态机与双层权限，而不需要仪表盘或图表。

## 2. 角色

| 能力                        | admin（运营负责人） | viewer（审计只读） |
| --------------------------- | ------------------- | ------------------ |
| 登录 / 查看列表与详情       | ✅                  | ✅                 |
| 新建 / 编辑员工、采购单     | ✅                  | ❌                 |
| 删除员工、采购单            | ✅                  | ❌                 |
| 采购单状态流转              | ✅                  | ❌                 |
| 接口层拦截（mock 同样校验） | 放行                | 403                |

权限不能只靠按钮隐藏：handler 对写操作返回 403；viewer 写入口不渲染（非 disabled）。

演示账号见 [AGENTS.md](../../AGENTS.md) / README。

## 3. 规则 ID（P0）

| ID     | 规则                                                                                           |
| ------ | ---------------------------------------------------------------------------------------------- |
| EMP-01 | 员工列表：关键词 / 部门 / 状态筛选 + 分页排序写入 URL；默认值不写 query                        |
| EMP-02 | 员工字段经 Zod 校验（姓名 ≥2、邮箱格式等）；422 与前端同一套字段映射                           |
| EMP-03 | 删除员工时若存在**未取消**的采购单 → `409 EMPLOYEE_HAS_ORDERS`，不级联删除                     |
| PO-01  | 采购单金额为 `amountCents` 整数分；表单以元输入、提交转分；非法金额 Zod 拒绝                   |
| PO-02  | 状态机仅允许合法边（见下节）；其余 → `409 INVALID_TRANSITION`；已批准等终态/保护态不可随意删除 |

## 4. 实体摘要

### 员工 Employee

| 字段                  | 约束要点                                 |
| --------------------- | ---------------------------------------- |
| id                    | `emp_` 前缀，服务端生成                  |
| name / email / title  | Zod 约束见 `contracts.ts`                |
| department            | engineering / ops / finance / hr / other |
| status                | active / inactive                        |
| createdAt / updatedAt | ISO UTC                                  |

### 采购单 PurchaseOrder

| 字段        | 约束要点                                            |
| ----------- | --------------------------------------------------- |
| id / poNo   | `po_`；单号 `PO-YYYYMMDD-####`，服务端生成          |
| employeeId  | 必须指向存在员工；列表内联 `employee: {id,name}`    |
| amountCents | 1 – 100_000_000（分）                               |
| status      | draft / submitted / approved / rejected / cancelled |
| note        | ≤ 200 字，可选                                      |

## 5. 采购单状态机（PO-02）

与当前 `purchaseOrderStatusSchema` / `purchaseOrderTransitionSchema` 对齐：

```
draft ──submitted──► submitted
submitted ──approved──► approved
submitted ──rejected──► rejected
submitted ──cancelled──► cancelled
```

规则：

1. 只允许上图边；其余流转 `409 INVALID_TRANSITION`。
2. `approved` / `rejected` / `cancelled` 为终态（不可再流转）。
3. `approved` 采购单不可删除（`409 PURCHASE_ORDER_APPROVED`），只能保留。
4. update schema 不含 `status`；状态只走 transition 接口。
5. 给 `inactive` 员工建单 → `422 EMPLOYEE_INACTIVE`（实现阶段落地）。

## 6. 页面（规划）

| 路由                   | 说明                          |
| ---------------------- | ----------------------------- |
| `/login`               | 预置采购账号一键进入          |
| `/employees`           | 员工列表（主工作台之一）      |
| `/employees/:id`       | 员工详情 + 关联采购单（可选） |
| `/purchase-orders`     | 采购单列表                    |
| `/purchase-orders/:id` | 详情 + 流转操作               |
| `*`                    | 404                           |

登录后默认进 `/employees`。完整 CRUD UI **尚未实现**，当前为占位页。

## 7. 明确不做（本轮）

仪表盘、导出 Excel、附件、多租户、i18n、ProComponents、全局 store、CRUD DSL。
