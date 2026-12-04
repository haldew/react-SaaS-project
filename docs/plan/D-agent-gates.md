# 04 Harness 体系

> **状态：设计 + 部分已落地。** Bootstrap（Vite、boundaries、Zod/MSW 骨架、`pnpm verify`、CI）已提交。本文区分「设计目标」与「当前实现」；命令以 [AGENTS.md](../../AGENTS.md) 与 [`scripts/verify.mjs`](../../scripts/verify.mjs) 为准。标「规划」的项尚未接入。

## 0. 定义

> **脚手架**：一次性生成目录与样板。
> **Harness**：让 AI 与人**持续**产出正确代码的上下文、约束、反馈、流程与过程证据。

可检验标准：新人/新会话只读仓库，能否在约 30 分钟内安全加字段或同类模块，且改错被自动拦住。

## 0.5 四篮交付物

| 篮子       | 产物                                                         | 当前状态                                 |
| ---------- | ------------------------------------------------------------ | ---------------------------------------- |
| **可执行** | `pnpm verify`、CI、`pnpm dev`（mock）                        | **已落地**；e2e / `spec:validate` 为规划 |
| **可阅读** | `AGENTS.md`、`.claude/commands/`、`docs/rules.md`、ADR、plan | **本提交落地**；OpenSpec 规划            |
| **可复用** | 分层目录、后续 PagedTable/BoundForm、command 模板            | 目录与边界已有；共享 UI 待 feat(ui)      |
| **可验证** | git log 粒度、CI、后续 iteration-log、契约覆盖数字           | 提交节奏已开始；度量随模块补齐           |

### 一眼减分

- 空 `harness/` 目录却无一条可跑命令；
- 文档只有形容词、没有具体路径与命令；
- 满屏 `eslint-disable` / `any`；
- 测试只盖工具函数、不盖错误分支；
- 演示时手改 mock 数据「制造」效果。

## 1. 六层

| 层     | 产出物                                           | 当前                  |
| ------ | ------------------------------------------------ | --------------------- |
| 上下文 | AGENTS、rules、plan、ADR、（规划）openspec       | 文档本批落地          |
| 约束   | TS strict、ESLint boundaries、禁 fetch、Prettier | **已落地**            |
| 反馈   | `pnpm verify`、Vitest；（规划）Playwright、spec  | verify **已落地**     |
| 流程   | 4 个 slash command；（规划）OpenSpec opsx        | commands **本批落地** |
| 证据   | git log、ADR、CI；（规划）iteration-log          | 进行中                |
| 度量   | verify 耗时、端点覆盖、第三模块成本              | 随迭代更新            |

## 2. AGENTS 落盘说明

完整正文见仓库根目录 [AGENTS.md](../../AGENTS.md)（已按员工 + 采购单改写，含 Must/Never、7 步配方、DoD、陷阱）。勿再维护一份过期「草案副本」；改约定只改 AGENTS.md。

## 3. Slash commands

`.claude/commands/`：`change` / `new-module` / `review` / `fix-ci`。  
opsx（OpenSpec）管「做什么」；这四个管「代码写成什么样」。OpenSpec 引入前，`/change` 仍可按 scope 文档产出 proposal/tasks 草稿。

## 4. `pnpm verify`（已实现）

实际步骤（[`scripts/verify.mjs`](../../scripts/verify.mjs)）：

1. `format` — prettier --check
2. `lint` — eslint --max-warnings=0
3. `layers` — `scripts/check-layers.mjs`
4. `typecheck` / `typecheck:node`
5. `test` — vitest run
6. `build` — vite build

设计要点：快速失败、逐步计时、纯 node 跨平台。

**规划接入（勿宣称已 shipping）**：`spec:validate`（OpenSpec）、契约覆盖脚本、Playwright e2e。

## 5. CI

`.github/workflows/ci.yml` 跑 `pnpm run verify`。规划：e2e artifact、spec 校验。

## 6. AI 反模式 → 门禁

| AI 常见错误          | 拦住它的东西                    |
| -------------------- | ------------------------------- |
| 组件里直接 fetch     | ESLint 限制 + boundaries        |
| 跨 module import    | eslint-plugin-boundaries        |
| 复制一份表格先跑通   | review 清单 + 复用 ADR          |
| useEffect 同步 Query | review + 集成测试               |
| 只写 happy path      | 三态检查 + 错误场景用例         |
| 改测试让实现通过     | `/fix-ci` 禁止 + review         |
| 浮点金额             | `amountCents` 命名 + Money 工具 |
| 一次提交过大         | Conventional Commits + 小切片   |

## 7. 过程证据（规划模板）

后续 `docs/iteration-log.md` 记录：任务、给 AI 的上下文、拦截点、返工耗时。提交纪律：一提交一切片；重构与功能分开。
