# 07 规格驱动（OpenSpec，即将引入）

## 0. 结论

| 问题     | 回答                                                               |
| -------- | ------------------------------------------------------------------ |
| 要不要用 | 要；只让它管「做什么 / 改了什么」，不当第三份实现真相              |
| 用哪个   | **OpenSpec**（轻、变更制、`validate --strict`）                    |
| 何时落地 | 在 harness 文档之后、共享 UI / 业务模块之前：`docs(spec): …` 提交  |
| 现状     | **尚未安装、未进 verify**；勿在 README「已实现」里写 spec:validate |

## 1. 为什么放在下一步

已有：分层约束、Zod/MSW、`pnpm verify`、AGENTS。缺的是**需求 → 任务 → 实现 → 验收**的可追溯链。OpenSpec 用 change + archive 补这一层，且能用硬门禁校验，而不是堆一份无人读的 PRD。

## 2. 计划目录

```
openspec/
├─ project.md                 # 从 01-scope 收敛的术语与非目标
├─ specs/
│  ├─ employees/spec.md
│  └─ purchase-orders/spec.md
├─ changes/
│  ├─ 001-employee-crud/
│  ├─ 002-purchase-order-crud/
│  └─ 003-rbac-readonly/
└─ archive/
```

需求稳定 ID：`EMP-*`、`PO-*`（与 [A-scope.md](./A-scope.md) 一致）。

## 3. 与现有文档的边界

| 文档        | 管什么           |
| ----------- | ---------------- |
| AGENTS.md   | 怎么写代码       |
| docs/plan/* | 怎么想、怎么切   |
| docs/adr/*  | 为什么选这个     |
| openspec/*  | 做什么、做完没有 |

同一事实只在一处「权威」；其它地方链接，不复制长段。

## 4. 接入 verify（规划）

落地后增加 `pnpm run spec:validate`（`openspec validate --strict` + 需求 ID 追溯脚本），再写入 `scripts/verify.mjs`。在此之前 AGENTS / README 必须标注为规划。

## 5. 与 slash 的关系

`/change` 是 propose 的项目化封装；`/new-module`、`/review`、`/fix-ci` 不重复实现 opsx 流程。
