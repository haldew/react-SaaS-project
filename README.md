# react-SaaS-project

员工 + 采购单 **采购协同台**。重点是 harness engineering（约束、反馈、可交接），而非视觉。

- [AGENTS.md](./AGENTS.md) — AI / 协作者入口
- [Harness 说明](./docs/plan/D-agent-gates.md)
- [业务范围](./docs/plan/A-scope.md)
- [ADR 0001 技术选型](./docs/adr/0001-tech-stack.md)
- [架构与复用边界](./docs/plan/B-layers.md)

## 状态

已落地：Vite 脚手架、分层边界（ESLint `boundaries`）、Zod 契约 + 员工/采购单 MSW handlers、`pnpm verify` 门禁（含 `spec:validate`）、OpenSpec、共享 UI（`PagedTable` / `BoundForm` / 金额元↔分）、鉴权会话恢复 / 角色守卫 / viewer 写入口裁剪、AGENTS 与 slash commands、方案文档。

业务模块（员工 / 采购单 **CRUD 页面**）尚未实现，后续提交补齐；占位页已按角色隐藏写入口。

## 要求

- Node.js >= 22
- pnpm >= 12（见 `packageManager`）

路径别名：`@/*` → `src/*`（见 `tsconfig.app.json` / `vite.config.ts`）。

## 安装与开发

```bash
pnpm install
pnpm dev
```

本地默认 `VITE_API_MODE=mock`（见 `.env.development`），浏览器侧由 MSW 拦截 `/api/*`。

演示账号（mock）：

| 角色       | 邮箱                   | 密码       |
| ---------- | ---------------------- | ---------- |
| 运营负责人 | ops.lead@acme-erp.test | Lead#Ops9x |
| 审计只读   | audit.ro@acme-erp.test | Audit#Ro48 |

## 验证

一条命令跑完 format / lint / boundaries / typecheck / test / build：

```bash
pnpm run verify
```

CI（`.github/workflows/ci.yml`）同样执行 `pnpm run verify`。

## 环境变量

见 `.env.example`：

- `VITE_API_MODE=mock|http`
- `VITE_API_BASE_URL`（默认 `/api`）
- `VITE_MOCK_LATENCY_MS`（仅 mock）

生产默认 `http`（`.env.production`）。需要带 mock 构建时：

```bash
VITE_API_MODE=mock pnpm run build
```

## 目录（摘要）

```
src/
  app/          # 路由、Provider、布局、守卫
  pages/        # 登录 + 占位页（员工 / 采购单待实现）
  modules/     # auth + employees / purchase-orders 桩
  kit/http/   # client / schema / MSW
  mocks/        # 浏览器 MSW worker 入口
docs/plan/      # 范围、契约、harness、交付节奏
.claude/commands/
```
