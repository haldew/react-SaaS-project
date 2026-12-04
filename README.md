# react-SaaS-project

内部采购协同台：维护员工、跟进采购单。仓库更在意可执行的工程约束与反馈回路，而不是视觉包装。

入口文档：

- [AGENTS.md](./AGENTS.md) — 协作与门禁说明
- [docs/plan/D-agent-gates.md](./docs/plan/D-agent-gates.md) — 约束 / 反馈如何拼在一起
- [docs/plan/A-scope.md](./docs/plan/A-scope.md) — 业务边界
- [docs/adr/0001-tech-stack.md](./docs/adr/0001-tech-stack.md) — 栈选型
- [docs/plan/B-layers.md](./docs/plan/B-layers.md) — 分层与复用

## 当前进度

已具备：Vite 工程、ESLint 分层边界、Zod 契约与员工/采购单 MSW、`pnpm verify`（含规格校验）、OpenSpec、共享 UI（`PagedTable` / `BoundForm` / 金额元↔分）、会话恢复与角色守卫、viewer 写入口裁剪、AGENTS 与 slash commands、方案文档。

员工 / 采购单的完整 CRUD 页面仍待后续提交；占位页已按角色隐藏写操作。

## 环境

- Node.js >= 22
- pnpm >= 12（见 `packageManager`）
- 路径别名 `@/*` → `src/*`

```bash
pnpm install
pnpm dev
```

开发默认 `VITE_API_MODE=mock`（`.env.development`），由 MSW 拦截 `/api/*`。

| 角色       | 邮箱                   | 密码       |
| ---------- | ---------------------- | ---------- |
| 运营负责人 | ops.lead@acme-erp.test | Lead#Ops9x |
| 审计只读   | audit.ro@acme-erp.test | Audit#Ro48 |

## 门禁

```bash
pnpm run verify
```

顺序：lint → layers → typecheck → typecheck:node → test → spec → build（见 `scripts/verify.mjs`）。CI（`.github/workflows/ci.yml`）跑同一条命令。

本仓库**未**接入 Playwright e2e、独立 `db:reset` 或 OpenAPI 导出；刷新页面即可复位 mock 种子。

## 环境变量

见 `.env.example`：

- `VITE_API_MODE=mock|http`
- `VITE_API_BASE_URL`（默认 `/api`）
- `VITE_MOCK_LATENCY_MS`（仅 mock）

生产默认 `http`。需要带 mock 的构建：

```bash
VITE_API_MODE=mock pnpm run build
```

## 目录速览

```
src/
  app/           路由、Provider、布局、守卫
  pages/         登录 + 占位（员工 / 采购单 UI 待补）
  modules/      auth；employees / purchase-orders 能力切片
  kit/http/    client、schema、MSW
  mocks/         浏览器 worker 入口
docs/plan/       范围、契约、harness、节奏
.claude/commands/
openspec/        规格与 change
```
