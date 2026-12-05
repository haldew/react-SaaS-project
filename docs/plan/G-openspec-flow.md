# 07 规格驱动（OpenSpec）

## 0. 结论

| 问题     | 回答                                                                    |
| -------- | ----------------------------------------------------------------------- |
| 要不要用 | 要；只让它管「做什么 / 改了什么」，不当第三份实现真相                   |
| 用哪个   | **OpenSpec**（轻、变更制、`validate --strict`）                         |
| 何时落地 | harness 文档之后、共享 UI / 业务模块之前：`docs(spec): …` 提交          |
| 现状     | **已安装并进 `verify`**（`pnpm run spec:validate`）；001–003 已 archive |

## 1. 为什么用

OpenSpec 用 change + archive 补齐**需求 → 任务 → 实现 → 验收**的可追溯链，且能用硬门禁校验，而不是堆一份无人读的 PRD。

## 2. 目录（当前）

```
openspec/
├─ project.md
├─ config.yaml
├─ specs/
│  ├─ auth/spec.md
│  ├─ employees/spec.md
│  └─ purchase-orders/spec.md
└─ changes/
   └─ archive/
      ├─ 2026-12-05-001-employee-crud/
      ├─ 2026-12-05-002-purchase-order-crud/
      └─ 2026-12-05-003-rbac-readonly/
```

需求稳定 ID：`EMP-*`、`PO-*`、`AUTH-*`（与 [A-scope.md](./A-scope.md)、[traceability.md](../traceability.md) 一致）。

## 3. 与现有文档的边界

| 文档        | 管什么           |
| ----------- | ---------------- |
| AGENTS.md   | 怎么写代码       |
| docs/plan/* | 怎么想、怎么切   |
| docs/adr/*  | 为什么选这个     |
| openspec/*  | 做什么、做完没有 |

同一事实只在一处「权威」；其它地方链接，不复制长段。

## 4. verify 接入（已落地）

`pnpm run spec:validate` = `openspec validate --all --strict` + 需求 ID 追溯（`scripts/check-spec.mjs`），已写入 `scripts/verify.mjs` 的 `spec` 步。

## 5. 与 slash 的关系

`/change` 是 propose 的项目化封装；`/new-module`、`/review`、`/fix-ci` 不重复实现 opsx 流程。新需求开 change → 实现 → `openspec archive <name> -y`。
