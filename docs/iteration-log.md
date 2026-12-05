# 迭代日志

按真实 `git log` 记节奏与返工信号。本仓库以「一事一提 + 提交前 verify」为主证据；条目对应提交哈希，不编造未发生的门禁故事。

## 提交序列（旧 → 新）

| Hash       | 主题                                                                             | 这一步解决什么                                                   |
| ---------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `6980417`  | `docs(adr): adopt mainstream tech stack and layered architecture`                | 先定栈与分层（ADR），避免边写边换依赖                            |
| `d811cc1`  | `feat: bootstrap verify pipeline, layers, zod and msw skeleton`                  | Vite 工程、`verify`、boundaries、Zod/MSW 骨架可跑                |
| `810d5a2`  | `docs: harness plan, AGENTS, commands and ADRs`                                  | AGENTS、slash commands、harness/plan、ADR 0002/0003 落盘         |
| `99cf5a1`  | `docs(spec): openspec + check-spec`                                              | OpenSpec + `check-spec` 进 verify；需求 ID 强制被测试引用        |
| `f901924`  | `feat(contract): employees and purchase-orders msw handlers with contract tests` | 员工/采购单 schema、handlers、契约测先于 UI                      |
| `58a4876`  | `feat(ui): PagedTable + BoundForm`                                               | 三态表格、Zod 表单、金额元↔分组件与单测                          |
| `79cba94`  | `feat(auth): session restore, role guard and viewer read-only`                   | 会话恢复、守卫、三角色矩阵（admin/buyer/viewer）写入口裁剪 + 403 |
| `7249c4f`  | `docs: reshape agent guide and ADRs for procurement workflows`                   | 把协作文案改成采购域口吻（账号、事故速查、流水线）               |
| `3842206`  | `feat(employees): list filters, drawer form and delete conflict`                 | 员工列表/URL 筛选/抽屉；`EMPLOYEE_HAS_ORDERS` 集成测             |
| `ce81c9a`  | `feat(purchase-orders): list, amount cents form and status transitions`          | 采购单列表/金额分/流转；hooks 仍本地实现（等第二调用点）         |
| `5770431`  | `refactor(kit): extract useListQuery after second module`                        | 抽出 `useListQuery`，回改员工；openspec 2.1 勾选                 |
| `1151cb6`  | `docs: simplify README and AGENTS, fold prior doc closeout`                      | 入口文档白话重排；验收锚点 + harness 宣称对齐一并收口            |
| `866035c`  | `test(e2e): cover auth employees and purchase-order P0 paths`                    | Playwright P0 8 条；CI 独立跑 e2e + 失败 artifact                |
| `67b50ab`  | `docs: archive openspec changes and align stale claims`                          | 001–003 archive；清掉 plan/commands 里过时「待补」宣称           |
| `a5d80f3`  | `test(e2e): cover P1 validation transition and guard paths`                      | Playwright P1：非法流转 / EMP-02 / inactive 建单 / 未登录跳转    |
| （本提交） | `style(ui): refine admin layout and login visual polish`                         | 管理台布局与登录视觉收束；头栏角色标签含采购员                   |

可选后续见 [F-ship-sequence.md](./plan/F-ship-sequence.md)：第三模块。

## 过程备注

### 复用边界故意晚抽

员工 list hook 先直写；采购单落地后才抽 `kit/lib/use-list-query.ts` 并回头改员工。证据提交：`5770431`。对应 [ADR 0003](./adr/0003-reuse-boundary.md)：编排类逻辑要有第二个真实调用点。

### 契约先于页面

`f901924` 把 MSW 与契约测放在 PagedTable / 业务页之前。目标是「类型绿但运行 500」更难混进主路径；后续员工/采购单页主要补集成测与 UI 编排。

### 文档与宣称能力

`7249c4f` 之后曾出现「计划语」残留（例如仍写 CRUD 待补）。收口时以代码与 `pnpm run verify` 为准：对齐 plan / AGENTS 宣称，并简化 README / AGENTS 入口文案；不补假能力。本提交再清一轮 archive 后仍残留的 plan / command 假宣称。

### 明确未做

- 独立 `db:reset` / OpenAPI 导出
- 第三业务模块（接入清单在 AGENTS，尚未开 change）
- 员工 / 采购单独立详情路由

### Playwright P0 + P1

`e2e/` 覆盖 AUTH-01..03（含 buyer 矩阵）+ 未登录跳转、EMP-01/02/03/03b、PO-01/02/02b + inactive 建单；`pnpm run test:e2e` 独立于 `verify`；CI 安装 Chromium 后跑，失败上传 report。

## 度量快照（文档收口时）

- `pnpm run verify` ≈ 18s
- Vitest：18 files / 107 tests
- OpenSpec：3 个 change 已 archive；AUTH-02 扩展为三角色；规格需求 8 条有测试引用；生效规格在 `openspec/specs/`
- MSW：auth / health / employees / purchase-orders（约 16 个 HTTP 形状）
- e2e：P0+P1 + buyer 矩阵（不进 verify）
