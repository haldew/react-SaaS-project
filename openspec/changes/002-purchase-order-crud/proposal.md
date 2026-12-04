# 002 采购单模块

## Why

员工建档后需要发起与跟进采购单：创建、提交、批准、驳回、取消。采购单带状态机与整数分金额，是验证「不只是 CRUD」的核心模块。

## What Changes

- 新增 `purchase-orders` 能力：列表（按状态/员工/关键词筛选）、创建（选员工、金额）、编辑（不改状态）、删除（已批准禁止）。
- 状态流转走独立接口，只允许 draft→submitted、submitted→approved|rejected|cancelled。
- 列表内联员工名快照，避免 N+1。
- 金额以整数分存储与传输，表单按元输入。

## Capabilities

### New Capabilities

- `purchase-orders`: 采购单列表、金额分存储、状态机与删除保护

### Modified Capabilities

## Impact

- 新增：`src/modules/purchase-orders/**`、`src/pages/purchase-orders/**`、`src/kit/http/mock/handlers/purchase-orders.ts`
- 修改：`contracts.ts`（PurchaseOrder 契约已有骨架）、路由
- 依赖：无新增
