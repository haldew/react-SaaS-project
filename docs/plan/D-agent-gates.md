# 04 工程约束与反馈回路

> 以仓库里**实际能跑的东西**为准：命令见 [AGENTS.md](../../AGENTS.md) 与 [`scripts/verify.mjs`](../../scripts/verify.mjs)。下文区分已接通与未接通。

## 脚手架 vs 持续约束

一次性生成目录叫脚手架。  
让人和 AI 在改采购单、员工字段时**持续**被同一套上下文、静态检查、测试与流程拦住——才是本文件要描述的回路。

可检验问题：新会话只读本仓库，能否在约半小时内安全加字段或同类模块，并且改错会被自动发现？

## 交付物怎么验

| 验法               | 对应产物                                                                  | 现状                           |
| ------------------ | ------------------------------------------------------------------------- | ------------------------------ |
| 当场跑通           | `pnpm run verify`、`pnpm run test:e2e`、`pnpm run dev`（mock）、CI        | 已接通；e2e 独立于 verify      |
| 十分钟读懂约定     | `AGENTS.md`、`docs/rules.md`、`.claude/commands/`、ADR、plan、`openspec/` | 已落盘                         |
| 问「加模块要改哪」 | 分层目录、`kit/ui`、command 模板                                          | 目录、边界与两模块 CRUD 页已有 |
| 用事实核对过程     | git 粒度、CI、`docs/traceability.md`、`docs/iteration-log.md`、契约测试   | 已有；数字随 verify 更新       |

减分信号：空壳目录却无可跑命令；文档只有形容词；靠 `eslint-disable` / `any` 过关；测试不盖错误码；演示时手改 mock 造效果。

## 回路分层（简表）

| 层     | 采购台里落在哪                                   | 状态                               |
| ------ | ------------------------------------------------ | ---------------------------------- |
| 上下文 | AGENTS、rules、plan、ADR、openspec               | 已有                               |
| 约束   | TS strict、layers、禁组件 `fetch`、Prettier      | 已有                               |
| 反馈   | `pnpm run verify`（Vitest + `spec`）+ `test:e2e` | 已有；e2e 不进 verify              |
| 流程   | 四个 slash command；OpenSpec change              | 已有                               |
| 证据   | git、ADR、CI、追溯表、iteration-log              | 已有                               |
| 度量   | verify 耗时、端点/需求覆盖、第三模块接入成本     | 快照见 iteration-log；第三模块未开 |

## Slash 与规格的分工

`.claude/commands/` 的 `change` / `new-module` / `review` / `fix-ci` 约束「代码怎么写完」。  
OpenSpec change 约束「做什么、验收是什么」。二者互补，不互相替代。

## `pnpm run verify` 步骤

1. `format` — prettier --check
2. `lint` — eslint --max-warnings=0
3. `layers` — `scripts/check-layers.mjs`
4. `typecheck` / `typecheck:node`
5. `test` — vitest run
6. `spec` — `scripts/check-spec.mjs --strict`（OpenSpec + 需求 ID 追溯）
7. `build` — vite build

设计：快速失败、逐步计时、纯 node 以便跨平台。

**尚未接入、文档不要写成已有**：独立 `db:reset`、OpenAPI 导出流水线。

## CI

`.github/workflows/ci.yml`：`pnpm run verify` → 安装 Chromium → `pnpm run test:e2e`；失败时上传 `playwright-report/` 与 `test-results/`。

## 典型写错 ↔ 哪道闸

| 写错                   | 闸                         |
| ---------------------- | -------------------------- |
| 组件内 `fetch`         | ESLint 限制                |
| 跨 module import       | layers                     |
| 复制一整份表格         | review + ADR 0003          |
| `useEffect` 同步 Query | review + 集成测            |
| 只测 happy path        | 三态与 409/422 用例        |
| 改断言刷绿             | `/fix-ci` 禁令 + review    |
| 金额用浮点             | `amountCents` + Money 工具 |
| 单提交塞进无关重构     | Conventional Commits 纪律  |

## 过程记录

过程证据见 [`docs/iteration-log.md`](../iteration-log.md)：真实提交序列、晚抽 `useListQuery`、契约先于页面。原则：一切片一提交；重构与功能分开。
