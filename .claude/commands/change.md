用 OpenSpec（引入后）开一个 change（`openspec/changes/<NNN>-<module>/`），对照 AGENTS.md 与 `docs/plan/A-scope.md` 产出：

- `proposal.md`：为什么做 / 做什么 / 明确不做
- `tasks.md`：每条 ≈ 一个可验证提交，可勾选
- `specs/<module>/spec.md`：delta 需求，稳定 ID（员工用 `EMP-*`，采购单用 `PO-*`）

必须覆盖：字段与约束、接口（method/path/错误码）、采购单状态流转、列表 URL 状态、Zod 校验、admin/viewer 权限、Given-When-Then 验收、测试对照。

约束：不写实现代码；命名对齐现有 `contracts.ts`；歧义进「待确认」。
完成后给 5 行摘要 + 3 个待确认问题；OpenSpec 落地后跑 `pnpm run spec:validate`。
