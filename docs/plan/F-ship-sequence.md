# 06 交付计划

## 1. 目标节奏

面试向仓库：先选栈与分层 → 可跑门禁骨架 → harness 文档 → OpenSpec → 共享 UI → 鉴权打磨 → 员工 → 采购单 → 抽取 list hook → 收口文档。

业务完整 CRUD **分后续提交**；本文件跟踪剩余切片。

## 2. 已完成

| 提交主题                                                          | 说明                                      |
| ----------------------------------------------------------------- | ----------------------------------------- |
| `docs(adr): adopt mainstream tech stack and layered architecture` | ADR 0001 + 架构初稿                       |
| `feat: bootstrap verify pipeline, layers, zod and msw skeleton`   | Vite/React19、门禁、契约/MSW 骨架、占位页 |
| `fix(auth): use distinct demo accounts for procurement console`   | 采购风味演示账号                          |
| `docs: harness plan, AGENTS, commands and ADRs`                   | 本批文档（进行中/刚落地）                 |
| `docs(spec): openspec + check-spec`                               | OpenSpec + `spec:validate`                |
| `feat(contract): employees and purchase-orders msw handlers…`     | 契约 + MSW handlers + 契约测              |
| `feat(ui): PagedTable + BoundForm`                                | 三态表格、Zod 表单、金额元↔分、组件测     |
| `feat(auth): session restore, role guard and viewer read-only`    | 会话恢复、RequireRole、viewer 写入口裁剪  |

## 3. 剩余提交（对齐约定节奏）

| 顺序 | 提交主题                                                     | 产出要点                                 |
| ---- | ------------------------------------------------------------ | ---------------------------------------- |
| 1    | `feat(employees): …`                                         | 员工列表/表单/删除 409、URL 状态、集成测 |
| 2    | `feat(purchase-orders): …`                                   | 采购单列表/金额分/状态流转、集成测       |
| 3    | `refactor(kit): extract useListQuery after second module` | 第二模块后抽取，回头改员工               |
| 4    | `docs: README acceptance + iteration-log`                    | 验收路径、度量、迭代日志                 |
| 可选 | `test(e2e): …` / `ci: …`                                     | Playwright、产物上传                     |

每条提交前 `pnpm run verify` 必须绿；功能与重构分开。

## 4. 退出标准（整仓）

- 员工 + 采购单 P0 规则（EMP-01..03、PO-01..02）可演示；
- viewer 无写入口且接口 403；
- `pnpm run verify` 全绿；宣称能力 ≤ 已实现；
- AGENTS 能指导第三模块接入。
