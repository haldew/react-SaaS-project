# 001 员工模块 CRUD

## Why

采购协同需要可维护的员工档案：查询、筛选、新建、编辑、停用。员工是采购单的前置依赖，也是第一个用来验证 harness（契约先行、Mock 先行、共享组件先行）的业务模块。

## What Changes

- 新增 `employees` 能力：分页列表、关键词/部门/状态筛选、排序、创建、编辑、删除（未取消采购单关联保护）。
- 员工表单复用 `BoundForm`，列表复用 `PagedTable`，筛选状态写入 URL（默认值不写 query）。
- 删除仍有未取消采购单的员工必须被拒绝并给出单数。
- viewer 角色只读；接口层同样拒绝写操作。

## Capabilities

### New Capabilities

- `employees`: 员工档案列表、筛选、创建/编辑/删除与关联保护

### Modified Capabilities

## Impact

- 新增：`src/modules/employees/**`、`src/pages/employees/**`、`src/kit/http/mock/handlers/employees.ts`
- 修改：`src/kit/http/contracts.ts`（Employee 契约已有骨架）、路由与侧边栏
- 依赖：无新增第三方依赖
