# 采购协同台

内部 SPA：管员工档案，跟采购单状态。默认走 Mock（MSW），业务代码不用改就能切真后端。

栈：React 19 · Ant Design 6 · TypeScript 6 · Vite 8 · TanStack Query 5 · Zod 4 · MSW 3 · Vitest 5。包管理器用 **pnpm 12**（见 `package.json` 的 `packageManager`）。

## 怎么跑起来

```bash
pnpm install
pnpm run dev          # http://localhost:3000，默认 VITE_API_MODE=mock
```

MSW worker 在 `public/mockServiceWorker.js`（已入库）。升级 MSW 后执行 `pnpm exec msw init public`。

切真后端（业务代码零改）：

```bash
VITE_API_MODE=http VITE_API_BASE_URL=http://localhost:8080/api pnpm run dev
```

生产构建读 `.env.production`（`VITE_API_MODE=http`）。要用 mock 做 `build + preview`：

```bash
VITE_API_MODE=mock pnpm run build
```

## 谁能登录

| 角色       | 邮箱                   | 密码        | 能力                            |
| ---------- | ---------------------- | ----------- | ------------------------------- |
| 运营负责人 | ops.lead@acme-erp.test | Lead#Ops9x  | 员工 / 采购单读写与状态流转     |
| 采购员     | buyer.po@acme-erp.test | Buyer#Po27x | 员工只读；采购单读写与状态流转  |
| 审计只读   | audit.ro@acme-erp.test | Audit#Ro48  | 全只读；UI 无写入口；写接口 403 |

种子在 `src/kit/http/mock/seed.ts`：8 名员工、11 张采购单。刷新页面即复位。**勿改**已有 admin/viewer 邮箱密码。

常用锚点：

- `emp_003`（李敏）挂有未取消采购单 → 删除应 `409 EMPLOYEE_HAS_ORDERS`
- `emp_004`（陈静）可删；`emp_005` / `emp_008` 为 `inactive` → 建单 `422 EMPLOYEE_INACTIVE`
- `po_001` `draft`；`po_002` `submitted`；`po_003` / `po_008` `approved`（不可删）

## 建议怎么点一遍

1. 用运营负责人登录；在员工列表试关键词 / 部门 / 状态，改分页后刷新，确认 URL 还原筛选。
2. 试删「李敏」：应被未取消采购单拦住；再删「陈静」应成功。
3. 打开采购单：对 `po_001` 做合法流转；对 `approved` 单尝试删除应失败；新建时金额按元输入、落库为分。
4. 用采购员登录：员工页无写入口；采购单可新建；员工写接口 403、采购单写接口放行。
5. 再用审计只读登录：员工与采购单写入口均消失；写接口仍 403。
6. 跑 `pnpm run verify`，对照 `git log --oneline` 与 [docs/iteration-log.md](./docs/iteration-log.md)。

需求 ID（EMP / PO / AUTH）与测试落点见 [docs/traceability.md](./docs/traceability.md)。

## 提交前跑什么

```bash
pnpm run verify
```

顺序（[`scripts/verify.mjs`](./scripts/verify.mjs)）：`lint` → `layers` → `typecheck` → `typecheck:node` → `format` → `test` → `spec` → `build`。

近期本机约 **18s**、**107** 条 Vitest；`layers` 有 6 个负向用例；`spec` 校验 OpenSpec 结构与需求 ID 至少被一个测试引用。CI 跑同一条 `verify`。

拆开跑可用：`pnpm run test` / `lint` / `spec:validate` / `build`。

e2e（可选；首次需装浏览器。只跑应用不需要）：

```bash
pnpm exec playwright install chromium
pnpm run test:e2e
```

`verify` 仍是单元/集成门禁，**不含** e2e；CI 在 `verify` 之后单独跑 Playwright（P0+P1），失败时上传 HTML report。无 Playwright 也能完整跑应用与 `verify`。

**没有、别当已有**：独立 `db:reset`、OpenAPI 导出。

## 页面能做什么

| 路由               | 行为                                                            |
| ------------------ | --------------------------------------------------------------- |
| `/login`           | 演示账号；会话可恢复                                            |
| `/employees`       | 筛选进 URL；抽屉表单；关联采购单删除保护（EMP-01…03）           |
| `/purchase-orders` | 状态 / 员工筛选；金额分；`transition` 状态机；`approved` 不可删 |
| `*`                | 404                                                             |

硬规则：

- 有未取消采购单的员工不可删 → `EMPLOYEE_HAS_ORDERS`（不级联）。
- 采购单状态只走 `POST …/transition`；非法边 → `INVALID_TRANSITION`。
- 金额字段一律 `amountCents`；表单元↔分只在 Money 输入/展示。
- 三角色：admin 全写；buyer 员工只读 / 采购单可写；viewer 全只读（UI 裁剪 + Mock 403）；403 不清会话。

分层：`app → pages → modules → kit`。展示复用 `PagedTable` / `BoundForm`；列表编排 `useListQuery` 在员工与采购单**两处都出现后**才抽出（[ADR 0003](./docs/adr/0003-reuse-boundary.md)）。

## 还没做的

- 无独立 HTTP 演示服务；`http` 模式需自备后端。
- 采购单无独立详情路由，编辑走抽屉。
- 列表未虚拟化（种子量级有意保持小）。

三个 OpenSpec change（员工 / 采购单 / 只读权限）已归档到 `openspec/changes/archive/`；当前生效规格在 `openspec/specs/`，对照表见 [docs/traceability.md](./docs/traceability.md)。

## 其它文档

- 协作约定：[AGENTS.md](./AGENTS.md)
- 范围 / 分层 / 契约 / harness / 交付节奏：`docs/plan/01`–`04`、`06`
- 过程证据：[docs/iteration-log.md](./docs/iteration-log.md)
- 栈选型：[docs/adr/0001-tech-stack.md](./docs/adr/0001-tech-stack.md)
