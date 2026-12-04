# AGENTS.md

人类与 AI 代理共用这一份。动手前先扫「业务上先记住」；加模块按下面步骤走。

## 先看这里

内部 **采购协同台**（Employees + Purchase Orders），纯 SPA。默认 MSW 按 Zod 契约挡在 `/api/*`；真服务设 `VITE_API_MODE=http`。

不清楚能不能做某功能 → [docs/plan/A-scope.md](./docs/plan/A-scope.md)、[openspec/project.md](./openspec/project.md)  
分层 / 该不该抽 → [docs/plan/B-layers.md](./docs/plan/B-layers.md)、[ADR 0003](./docs/adr/0003-reuse-boundary.md)  
接口与错误码 → [docs/plan/C-http-shapes.md](./docs/plan/C-http-shapes.md)、`src/kit/http/contracts.ts`  
门禁与 slash → [docs/plan/D-agent-gates.md](./docs/plan/D-agent-gates.md)、`.claude/commands/`  
需求 ↔ 测试 → [docs/traceability.md](./docs/traceability.md)

## 业务上先记住

| 冲动 / 症状               | 正确行为                                                                          | 锚点                         |
| ------------------------- | --------------------------------------------------------------------------------- | ---------------------------- |
| 删员工时顺手清关联采购单  | 仍有**非 `cancelled`** 采购单 → `409 EMPLOYEE_HAS_ORDERS`（附单数），**禁止级联** | EMP-03                       |
| 表单里直接改 `status`     | 状态只能 `POST …/transition`；非法边 → `409 INVALID_TRANSITION`                   | PO-02                        |
| `amount * 100` 用浮点     | 传输与存储一律整数分 `amountCents`；元↔分只在 Money 输入/展示                     | PO-01                        |
| 给停用员工下单            | `422 EMPLOYEE_INACTIVE`                                                           | openspec employees / PO 规则 |
| `approved` 单想删掉       | `409 PURCHASE_ORDER_APPROVED`，终态保留                                           | PO-02                        |
| preview 构建里找不到 mock | `.env.production` 固定 `http`；演示 mock 需 `VITE_API_MODE=mock pnpm run build`   | —                            |

金额口诀：**输入按元，落库按分**；业务代码里不要出现金额浮点乘除。

其它工具链坑：AntD 6 Modal/Drawer 销毁属性与 `validateFields` reject 形状见 [ADR 0002](./docs/adr/0002-antd-version.md)；`message`/`modal`/`notification` 走 `App.useApp()`；`public/mockServiceWorker.js` 必须入库；Router 7 的 search 是字符串，分页先 `Number()`；Query v5 的 `onSuccess` 不在 `useQuery` 上。

## 目录怎么分

```
src/app → src/pages → modules → kit
```

| 路径               | 职责                                                           |
| ------------------ | -------------------------------------------------------------- |
| `src/app`          | 路由、Provider、布局、守卫                                     |
| `src/pages`        | 路由页编排（登录 / 员工 / 采购单列表）                         |
| `src/modules`      | `auth` / `employees` / `purchase-orders`：api、列、表单、hooks |
| `src/kit`          | ui 封装、api client、mock、lib、config                         |
| `docs/adr`         | 决策（为什么选）                                               |
| `docs/plan`        | 设计说明                                                       |
| `.claude/commands` | slash 工作流                                                   |
| `openspec`         | 规格与 change                                                  |

依赖只许向下。`modules` 之间禁止互相 import。

## 写代码时的规矩

包管理器锁定 **pnpm**，不要混 npm。提交前跑 `pnpm run verify`（顺序：`lint` → `layers` → `typecheck` → `typecheck:node` → `format` → `test` → `spec` → `build`）。

**仓库里没有的东西不要写成已实现**：独立 `db:reset`、OpenAPI 导出。Playwright e2e 已接（`pnpm run test:e2e`），**不在** `verify` 内；CI 单独跑。Mock 种子刷新页面即回初始。TypeScript 钉在 **6.x**。

### 要这样做

1. HTTP 一律走 `src/kit/http/request.ts`。
2. 新接口：schema → mock handler → 契约测 → UI（禁止先画页再补契约）。
3. 列表用 `kit/ui/paged-table`，表单用 `kit/ui/bound-form`；要扩展就加 props。
4. 可见数据区覆盖 loading / empty / error（error 可重试）。
5. 筛选、分页、排序进 URL；默认值不写。
6. 金额一律 `amountCents`；校验只维护 Zod，422 同一套字段映射。
7. 跨模块工具进 `kit/lib`，且已有 ≥2 调用点再抽。
8. bugfix 附带会失败的测试；Conventional Commits，一事一提。
9. 改需求同步 openspec tasks 与 spec delta。

### 别这样做

- 组件 / hook 里 `fetch`、`axios`、`useEffect` 手写请求。
- `modules/a` import `modules/b`，或 `kit` 依赖上层。
- `any` / `@ts-ignore` / 无理由 `eslint-disable`。
- module 内再抄一套表格/表单；为「以后可能」提前抽 DSL。
- 改断言 / 改 mock 种子「刷绿」。
- 第二套样式、ProComponents、unplugin 自动导入、配置化 CRUD 引擎。
- 提交 `console.log`、注释废代码、未使用导出。

常用命令：`pnpm run dev` / `verify` / `test` / `test:e2e` / `test:watch` / `lint` / `spec:validate` / `build`。

## 新模块怎么加

不要跳步；每步用括号内命令自检。

1. **开 change**：`/change <module>` → `proposal.md` / `tasks.md` / `specs/<module>/spec.md`（员工 `EMP-*`，采购单 `PO-*`）。
2. **契约**：`src/kit/http/contracts.ts` 增加实体与 filters，导出类型。
3. **Mock**：`src/kit/http/mock/handlers/<module>.ts` 实现并注册；补契约测试。
4. **Module 切片**：`src/modules/<module>/` 下 `api.ts`、`columns.tsx`、`form.tsx`、`hooks.ts`。
5. **页面**：`src/pages/<module>/` list，接 list hook + PagedTable + BoundForm。
6. **入口**：路由 + 侧栏（含角色裁剪）。
7. **收口**：schema 单测 + 列表集成测 + 相关 e2e → `pnpm run verify`；改交互后再跑 `pnpm run test:e2e`。

改契约短路径：`schema → 失败测试 → handler → 前端类型 → pnpm run verify`。反序几乎必然「类型绿、运行 500」。

## 提交前自检

- [ ] `pnpm run verify` 全绿
- [ ] 新逻辑有测；故意改坏实现时测会红
- [ ] 三态与可读错误文案就绪
- [ ] URL 能还原筛选；刷新不丢
- [ ] 角色矩阵：admin 全写；buyer 员工只读 / 采购单可写；viewer 全只读；无写权限接口仍 403
- [ ] 无新增 `any` / `ts-ignore` / 无说明的 `eslint-disable`
- [ ] 无跨 module import
- [ ] 主路径可键盘完成，焦点可见
- [ ] 契约变更已有请求/响应覆盖
- [ ] 需求变更：openspec tasks 已勾、spec delta 已写
- [ ] 提交信息合规，diff 无夹带

## 账号

种子：`src/kit/http/mock/seed.ts`。**已有 admin/viewer 账号勿改**（可追加角色账号）。

| 角色       | 邮箱                   | 密码        |
| ---------- | ---------------------- | ----------- |
| 运营负责人 | ops.lead@acme-erp.test | Lead#Ops9x  |
| 采购员     | buyer.po@acme-erp.test | Buyer#Po27x |
| 审计只读   | audit.ro@acme-erp.test | Audit#Ro48  |

## 不懂时怎么办

- 契约含糊：先改 schema，在提交说明写清假设，不私自加字段。
- 规格没写到：change 里标「待确认」，按最小切片推进。
- 测试与实现打架：先判定谁错，把结论写进 commit message。
