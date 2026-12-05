# 06 交付计划

## 1. 目标节奏

面试向仓库：先选栈与分层 → 可跑门禁骨架 → harness 文档 → OpenSpec → 契约/MSW → 共享 UI → 鉴权 → 员工 → 采购单 → 抽取 list hook → 收口文档。

## 2. 已完成（与 `git log` 对齐）

| 提交主题                                                                | 说明                                        |
| ----------------------------------------------------------------------- | ------------------------------------------- |
| `docs(adr): adopt mainstream tech stack and layered architecture`       | ADR 0001 + 架构初稿                         |
| `feat: bootstrap verify pipeline, layers, zod and msw skeleton`         | Vite/React19、门禁、契约/MSW 骨架           |
| `docs: harness plan, AGENTS, commands and ADRs`                         | harness / AGENTS / commands / ADR 0002·0003 |
| `docs(spec): openspec + check-spec`                                     | OpenSpec + `spec:validate`                  |
| `feat(contract): employees and purchase-orders msw handlers…`           | 契约 + MSW handlers + 契约测                |
| `feat(ui): PagedTable + BoundForm`                                      | 三态表格、Zod 表单、金额元↔分               |
| `feat(auth): session restore, role guard and viewer read-only`          | 会话恢复、守卫、viewer 只读                 |
| `docs: reshape agent guide and ADRs for procurement workflows`          | 采购域协作文案重写                          |
| `feat(employees): list filters, drawer form and delete conflict`        | 员工 CRUD + EMP-03                          |
| `feat(purchase-orders): list, amount cents form and status transitions` | 采购单 CRUD + 流转                          |
| `refactor(kit): extract useListQuery after second module`            | 共享 list hook + 回改员工                   |
| `docs: simplify README and AGENTS, fold prior doc closeout`             | 入口文档白话重排；验收锚点 + 宣称对齐收口   |
| `test(e2e): cover auth employees and purchase-order P0 paths`           | Playwright P0；CI 独立跑 e2e                |
| `docs: archive openspec changes and align stale claims`                 | 001–003 archive；清掉过时「待补」宣称       |

细节与备注见 [iteration-log.md](../iteration-log.md)。

## 3. 可选后续

| 主题                 | 产出要点                                     |
| -------------------- | -------------------------------------------- |
| 第三业务模块（可选） | 按 AGENTS 模块接入流水线；尽量不动 `kit/` |

每条提交前 `pnpm run verify` 必须绿；功能与重构分开。

## 4. 退出标准（整仓）

- 员工 + 采购单 P0 规则（EMP-01..03、PO-01..02）可演示；
- viewer 无写入口且接口 403；
- `pnpm run verify` 全绿；宣称能力 ≤ 已实现；
- OpenSpec 三个 change 已 archive；`openspec/specs/` 为生效规格；
- P0+P1 e2e 可跑（独立于 verify）；
- AGENTS 能指导第三模块接入。
