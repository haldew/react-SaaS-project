# /change — 开采购域 OpenSpec change

## 输入

- 模块短名：`employees` | `purchase-orders` | 其它（需与目录一致）
- 可选：一句话动机（例：「采购单增加供应商备注」）

## 输出契约（只写文档，不写业务代码）

目录：`openspec/changes/<NNN>-<module>/`

| 文件                     | 必须回答                                                            |
| ------------------------ | ------------------------------------------------------------------- |
| `proposal.md`            | 业务动机 · 范围内能力 · **明确不做** · 影响的角色（admin / viewer） |
| `tasks.md`               | 可勾选任务；每条 ≈ 一次可验证提交                                   |
| `specs/<module>/spec.md` | delta；稳定 ID（`EMP-*` / `PO-*` / `AUTH-*`）                       |

## 规格正文最低覆盖

- 字段、约束、默认值
- method / path / 成功与错误码（含 `EMPLOYEE_HAS_ORDERS`、`INVALID_TRANSITION` 等采购相关码，若触及）
- 采购单状态边（若模块相关）
- 列表与 URL 状态
- Zod 为校验源
- admin 可写 / viewer 只读
- Given-When-Then 验收句
- 每条需求对应哪类测试（契约 / 组件 / 集成；e2e 仅写已有或本 change 会新增的用例，勿虚报覆盖）

## 约束

- 命名对齐现有 `contracts.ts`
- 吃不准的进「待确认」，禁止猜产品
- 对照 `AGENTS.md` 与 `docs/plan/A-scope.md`

## 完成回执

1. 五句话摘要
2. 三个待确认问题
3. OpenSpec 已接入时执行：`pnpm run spec:validate`
