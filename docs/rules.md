# 按需规则

> AGENTS.md 是入口；本文件是细则，相关任务再读对应小节。

## 1. 网络与契约

- 业务只调 `modules/*/api.ts`；内部用 `kit/http/request.ts`。
- 响应经 Zod 校验；错误体解析失败回落 `INTERNAL`。
- 改契约：schema → 失败测试 → handler → 前端 → verify。
- Mock 入参出参都要校验，否则契约测试假绿。

## 2. 状态

- 服务端数据：TanStack Query；key 放 `cache-keys.ts`。
- 筛选/分页/排序：URL；默认值不写入。
- 表单：antd Form 实例，不另维护一份 useState 镜像。
- 禁止 `useEffect` 把 query 同步进 state。

## 3. 表格与表单（共享 UI 落地后）

- 列表用 `kit/ui/paged-table`；列定义在 `modules/*/columns.tsx`。
- 三态：`loading | error | empty | ready`。
- 字段配置在 `modules/*/form.tsx`；不写 antd `rules`。
- 422 用同一套字段映射；金额只在 Money 输入/展示处做元↔分。

## 4. 业务约束

- 删除员工：未取消采购单 → `EMPLOYEE_HAS_ORDERS`。
- 采购单流转：只允许 PO-02 合法边；金额用 `amountCents`。
- viewer：写入口不渲染；接口仍 403。

## 5. 测试与提交

- 新逻辑有测试；改坏实现必须会红。
- Conventional Commits；提交前 `pnpm run verify`。
- 重构与功能、契约变更分开提交。
