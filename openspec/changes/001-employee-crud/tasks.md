# Tasks

## 1. 契约与 Mock

- [x] 1.1 补齐 Employee create/update 与校验映射，并确认 schema 单测覆盖 EMP-02
- [x] 1.2 实现员工 mock handlers（list/get/create/update/delete）并确认契约测试覆盖 401/403/409
- [x] 1.3 补契约测试：URL 筛选参数、EMPLOYEE_HAS_ORDERS 冲突

## 2. 共享组件

- [x] 2.1 `PagedTable` 支持三态、工具栏、受控分页与排序，并用组件测试验证
- [x] 2.2 `BoundForm` 支持 Zod 提交校验与 422 回填，并用组件测试验证
- [x] 2.3 `useQueryState` / QueryToolbar 写入 URL 且默认值不落 query，并用单测验证

## 3. 页面

- [x] 3.1 员工列表页：搜索、筛选、排序、分页全部进 URL，验证 EMP-01
- [x] 3.2 新建/编辑抽屉复用 BoundForm，验证 EMP-02
- [x] 3.3 删除确认与 409 `EMPLOYEE_HAS_ORDERS` 文案，验证 EMP-03
- [x] 3.4 空态、错误态、加载态齐全

## 4. 验证

- [x] 4.1 集成测试：筛选、创建、删除冲突
- [x] 4.2 e2e：EMP-01、EMP-03（含 emp_003 / emp_004）
- [x] 4.3 `pnpm run verify` 全绿
