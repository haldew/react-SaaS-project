# 任务触发规则

> 入口仍是 `AGENTS.md`。下面按「你正在做什么」取用，不必整篇通读。

## 触发：加 / 改 HTTP 端点

- 业务只调用 `modules/*/api.ts`；其内使用 `kit/http/request.ts`。
- 响应必须过 Zod；错误体解析失败回落 `INTERNAL`。
- 顺序：`schema` → 先写会失败的测试 → handler → 前端 → `pnpm run verify`。
- Mock 对入参、出参都校验，避免契约测试假绿。

## 触发：做列表页或改筛选

- 服务端数据进 TanStack Query；key 集中在 `cache-keys.ts`。
- 筛选 / 分页 / 排序写入 URL；默认值不要写入。
- 列表容器用 `kit/ui/paged-table`；列放 `modules/*/columns.tsx`。
- 四态：`loading | error | empty | ready`；error 提供重试。

## 触发：做表单或改字段校验

- 字段配置在 `modules/*/form.tsx`；校验只写 Zod，不写 antd `rules`。
- 表单值以 antd Form 实例为准，不要再镜像一份 `useState`。
- 422 与前端共用字段映射；金额只在 Money 输入/展示做元↔分。
- 禁止 `useEffect` 把 Query 结果同步进本地 state。

## 触发：删员工 / 流转采购单 / 动金额

- 未取消采购单堵住删员工 → `EMPLOYEE_HAS_ORDERS`。
- 状态机只允许 PO-02 边；非法 → `INVALID_TRANSITION`。
- 金额字段始终 `amountCents`；业务代码禁止浮点乘除。

## 触发：改权限或登录态

- admin 全写；buyer 员工只读、采购单可写；viewer 全只读。无写权限：入口不渲染；接口仍须 403。
- 401 清 token 并回登录；403 不应误清会话。

## 触发：准备提交

- 新逻辑有测试；故意改坏要实现会红。
- Conventional Commits；提交前 `pnpm run verify`。
- 重构、功能、契约变更尽量分提交。
