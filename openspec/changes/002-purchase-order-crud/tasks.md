# Tasks

## 1. 契约与 Mock

- [x] 1.1 补齐 PurchaseOrder create/update/filters/transition 与金额校验，确认 schema 单测覆盖 PO-01
- [x] 1.2 实现 mock handlers：list/get/create/update/delete/transition
- [x] 1.3 契约测试：非法流转、已批准删除、inactive 员工建单

## 2. 共享与复用

- [x] 2.1 抽取 `useListQuery`（等本模块落地后单独 commit；本提交 hooks 仍本地）
- [x] 2.2 元↔分转换只在统一入口（`YuanField` / `FenDisplay` / `format`），单测覆盖边界

## 3. 页面

- [x] 3.1 采购单列表：状态/员工筛选、金额排序、分页
- [x] 3.2 新建/编辑表单：异步员工搜索、元↔分，验证 PO-01
- [x] 3.3 状态操作：按状态显示可用动作，失败回滚，验证 PO-02
- [x] 3.4 空态、错误态

## 4. 验证

- [x] 4.1 集成测试：创建、流转、删除限制
- [ ] 4.2 e2e：PO-01、PO-02（规划）
- [x] 4.3 `pnpm run verify` 全绿
