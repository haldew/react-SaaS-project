# 02 架构与复用边界

> **设计文档**：本文定分层、目录与状态归属。应用骨架（boundaries / Zod / MSW / verify）已落地；员工与采购单完整业务页仍待后续提交。
>
> 版本基线：React 19 · Ant Design 6.x · Vite · TanStack Query v5 · Zod · MSW · Vitest · React Router 7 · pnpm。

## 1. 分层

```
app（路由、Provider、布局、守卫）
  └─ pages（路由级页面，只做编排）
       └─ modules（employees / purchase-orders / auth：schema、api、列定义、表单配置）
            └─ kit（ui 封装、api 客户端、lib、config）
```

依赖只允许**从上往下**。`kit` 不认识任何 module；module 之间互不 import；`app` 可被 pages 引用，但 module 不能反向依赖 `app`。

```mermaid
graph TD
  app --> pages
  pages --> modules
  modules --> kit
  app --> kit
  pages --> kit
```

## 2. 目录草图

```
src/
  app/
    router.tsx
    providers.tsx
    guard.tsx
    layout/
  pages/
    login/index.tsx
    employees/{list,detail}.tsx
    purchase-orders/{list,detail}.tsx
    not-found.tsx
  modules/
    auth/{api.ts,schema.ts,session.ts}
    employees/
      api.ts
      schema.ts
      columns.tsx
      form.tsx
      hooks.ts
    purchase-orders/
      api.ts
      schema.ts
      columns.tsx
      form.tsx
      hooks.ts
  kit/
    ui/
      paged-table/
      bound-form/
    api/
      client.ts
      errors.ts
      cache-keys.ts
      mock/
    lib/
      use-query-state.ts
      format.ts
    config/env.ts
  test/
  mocks/browser.ts
```

不建 `components/` 大杂烩、不建 `utils/` 垃圾桶。文件放哪里由「它认识谁」决定。ESLint `boundaries` 与 `scripts/check-layers.mjs` 已固化。

## 3. 状态归属

| 状态               | 归属                                  | 理由                       |
| ------------------ | ------------------------------------- | -------------------------- |
| 服务端数据         | TanStack Query                        | 缓存、失效、重试、竞态     |
| 筛选 / 分页 / 排序 | **URL**                               | 可分享、可后退、刷新不丢   |
| 表单草稿           | antd Form 实例（非受控）              | 少重渲染，易回填服务端错误 |
| 抽屉开关、选中行   | 组件本地 state / Table `rowSelection` | 不需要跨页                 |
| 登录态             | Query + localStorage（mock token）    | 刷新保持                   |
| 全局 store         | **没有**                              | 没有跨页客户端共享状态     |

## 4. 复用边界

**可以先做的展示型封装**（形状稳定）：

- `PagedTable`：三态 + 工具栏 + URL 分页/排序
- `BoundForm`：FieldConfig 驱动 + Zod 校验

**编排型逻辑必须两遍之后再抽**：

1. 员工模块先直写 `useEmployeeList`，允许重复。
2. 采购单模块出现第二个调用点时，再抽 `useListQuery`（或等价 list hook）。
3. 抽完回头改员工模块，用测试确认无回归。git log 应能看见「改 A」这一步。

判断标准：新增同类模块时尽量不动 `kit/`；不做配置驱动 CRUD DSL。

## 5. 后续实现

共享 UI（PagedTable / BoundForm）、员工与采购单 CRUD、OpenSpec 按 [F-ship-sequence.md](./F-ship-sequence.md) 分提交落地。详见 [ADR 0001](../adr/0001-tech-stack.md)、[ADR 0003](../adr/0003-reuse-boundary.md)。
