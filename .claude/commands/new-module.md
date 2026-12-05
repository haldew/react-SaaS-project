# /new-module — 采购协同台模块落地清单

目标模块：`<模块名>`（对照现有 `employees`、`purchase-orders`）。

## 开工前（输出计划，等确认）

- [ ] 列出将改动的路径（schema / handlers / modules / pages / 路由）
- [ ] 标明每步的验证命令
- [ ] 声明是否需要动 `kit/ui` props（默认：**不改语义**，扩展需先陈述理由）

## 执行清单（打勾前进；失败先修）

- [ ] OpenSpec change 已开（或复用进行中的 change）
- [ ] `contracts.ts` 实体 + filters 已加，类型已导出
- [ ] `handlers/<module>.ts` 已实现并注册；契约测试覆盖主路径与 `409`/`422`
- [ ] `modules/<module>/`：`api.ts` · `columns.tsx` · `form.tsx` · `hooks.ts`
- [ ] `pages/<module>/`：list 编排接 PagedTable + BoundForm
- [ ] 路由与侧栏入口；viewer 看不到写操作
- [ ] 若涉金额：只用 `amountCents`，元↔分留在 Money 组件
- [ ] 若涉删员工 / 流转：覆盖 `EMPLOYEE_HAS_ORDERS` / `INVALID_TRANSITION`

## 收尾

```bash
pnpm run verify
```

回复：通过/失败步骤 · 大致耗时 · 未做项（例如本模块尚未补的 e2e，或有意不做的详情路由）。
