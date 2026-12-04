# AGENTS.md

面向采购协同台的协作说明书：人类与 AI 代理共用这一份。  
动手前先扫「域事故速查」和「门禁对照表」；加业务能力时走「模块接入流水线」。

---

## 读什么

| 场景                 | 打开                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| 不清楚能不能做某功能 | [docs/plan/A-scope.md](./docs/plan/A-scope.md)、[openspec/project.md](./openspec/project.md)    |
| 分层 / 复用该不该抽  | [docs/plan/B-layers.md](./docs/plan/B-layers.md)、[ADR 0003](./docs/adr/0003-reuse-boundary.md) |
| 接口字段与错误码     | [docs/plan/C-http-shapes.md](./docs/plan/C-http-shapes.md)、`src/kit/http/contracts.ts`      |
| 门禁与 slash 工作流  | [docs/plan/D-agent-gates.md](./docs/plan/D-agent-gates.md)、`.claude/commands/`                 |
| 需求 ↔ 测试对照      | [docs/traceability.md](./docs/traceability.md)                                                  |
| 为什么选这套栈       | [ADR 0001](./docs/adr/0001-tech-stack.md)                                                       |

产品一句话：内部 **采购协同台**（Employees + Purchase Orders），纯 SPA。HTTP 由 MSW 按 Zod 契约挡在 `/api/*`；需要真服务时设 `VITE_API_MODE=http`。

---

## 域事故速查（先记这些）

采购域最容易在「看起来能编译」时踩坑：

| 症状 / 冲动                | 正确行为                                                                            | 规格锚点                     |
| -------------------------- | ----------------------------------------------------------------------------------- | ---------------------------- |
| 删员工时顺手清掉关联采购单 | 若仍有**非 `cancelled`** 采购单 → `409 EMPLOYEE_HAS_ORDERS`（附单数），**禁止级联** | EMP-03                       |
| 表单里直接改 `status`      | 状态只能 `POST …/transition`；非法边 → `409 INVALID_TRANSITION`                     | PO-02                        |
| `amount * 100` 用浮点      | 传输与存储一律整数分 `amountCents`；元↔分只在 Money 输入/展示两处                   | PO-01                        |
| 给停用员工下单             | `422 EMPLOYEE_INACTIVE`                                                             | openspec employees / PO 规则 |
| `approved` 单想删掉        | `409 PURCHASE_ORDER_APPROVED`，终态保留                                             | PO-02                        |
| preview 构建里找不到 mock  | `.env.production` 固定 `http`；演示 mock 需 `VITE_API_MODE=mock pnpm run build`     | —                            |

金额口诀：**输入按元，落库按分**；业务代码里不要出现金额浮点乘除。

其它工具链坑：AntD 6 Modal/Drawer 销毁属性与 `validateFields` reject 形状见 [ADR 0002](./docs/adr/0002-antd-version.md)；`message`/`modal`/`notification` 走 `App.useApp()`；`public/mockServiceWorker.js` 必须入库，升级 MSW 后 `pnpm exec msw init public`；Router 7 的 search 参数是字符串，分页先 `Number()`；Query v5 的 `onSuccess` 不在 `useQuery` 上。

---

## 门禁对照表（替代口头 Must / Never）

规则写成「违规方式 → 哪道闸拦住」，比清单好背。

### 会被工具直接打回

| 若你这样写                                                 | 闸口                                                    | 备注                                       |
| ---------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------ |
| 组件 / hook 里 `fetch`、引入 `axios`、`useEffect` 手写请求 | ESLint（禁 globals）+ boundaries                        | 一律走 `kit/http/request.ts`            |
| `modules/a` import `modules/b`，或 `kit` 依赖上层     | `eslint-plugin-boundaries` + `scripts/check-layers.mjs` | 依赖只许 `app → pages → modules → kit` |
| 未格式化 / 类型错误 / 测试红 / 规格断链                    | `pnpm run verify` 各步                                  | 见下方命令表                               |
| OpenSpec 结构坏掉或需求 ID 无测试引用                      | `spec` 步（`check-spec.mjs --strict`）                  | 改需求后必跑                               |

### 评审与 DoD 会卡（工具未必立刻红）

| 期望                                                                     | 反例                                        | 处理                             |
| ------------------------------------------------------------------------ | ------------------------------------------- | -------------------------------- |
| 新接口：schema → mock handler → 契约测 → UI                              | 先画页面再补契约                            | 打回；易出现「类型绿、运行 500」 |
| 列表 / 表单复用 `kit/ui/paged-table`、`bound-form`                    | module 内再抄一套表格                      | 扩展 props；见 ADR 0003          |
| 可见数据区覆盖 loading / empty / error（error 可重试）                   | 空白转圈或静默失败                          | UI 补齐                          |
| 筛选、分页、排序进 URL；默认值不写                                       | 只放 React state                            | 刷新丢条件即不合格               |
| 校验只维护 Zod；422 同一套字段映射                                       | 再写 antd `rules`                           | 删掉重复源                       |
| 跨模块工具进 `kit/lib`，且已有 ≥2 调用点                              | 为「以后可能」提前抽 DSL                    | 等第二处再抽                     |
| bugfix 附带会失败的测试                                                  | 只改实现                                    | 补测                             |
| Conventional Commits，一事一提；新依赖写清「现有不够」                   | 大杂烩 diff / 静默加包                      | 拆提交                           |
| 无 `any` / `@ts-ignore` / 无理由 `eslint-disable`                        | 为过门禁关掉检查                            | 同行注明原因                     |
| 无第二套样式、无 ProComponents、无 unplugin 自动导入、无配置化 CRUD 引擎 | Tailwind 混用、ProTable、万能 schema 驱动页 | 拒绝合入                         |
| 不提交 `console.log`、注释废代码、未使用导出                             | 调试残留                                    | 清掉                             |
| 不靠改断言 / 改 mock 种子「刷绿」                                        | 测试错了却先改期望                          | 先举证再改测                     |

---

## 布局与依赖方向

```
src/app → src/pages → src/modules/* → src/shared
```

| 路径               | 职责                                                           |
| ------------------ | -------------------------------------------------------------- |
| `src/app`          | 路由、Provider、布局、守卫                                     |
| `src/pages`        | 路由页编排（员工 / 采购单完整 UI 仍在补齐）                    |
| `src/modules`     | `auth` / `employees` / `purchase-orders`：api、列、表单、hooks |
| `src/kit`       | ui 封装、api client、mock、lib、config                         |
| `docs/adr`         | 决策（为什么选）                                               |
| `docs/plan`        | 设计说明                                                       |
| `.claude/commands` | slash 工作流                                                   |
| `openspec`         | 规格与 change                                                  |

---

## 工具命令（与 `package.json` / `verify.mjs` 对齐）

包管理器锁定 **pnpm**（`packageManager` + `pnpm-lock.yaml`），不要混 npm。

| 命令                                     | 作用                                    | 时机                 |
| ---------------------------------------- | --------------------------------------- | -------------------- |
| `pnpm run dev`                           | Vite 开发（默认 mock）                  | 日常                 |
| `pnpm run verify`                        | 全部门禁（见下）                        | **每次提交前**       |
| `pnpm run test`                          | Vitest 一次跑完                         | 改逻辑               |
| `pnpm run test:watch`                    | Vitest 监听                             | 本地迭代             |
| `pnpm run lint`                          | ESLint（含 boundaries、禁组件 `fetch`） | 改结构               |
| `pnpm run spec:validate` / `spec:strict` | OpenSpec `--strict` + 需求 ID 追溯      | 改需求后             |
| `pnpm run build`                         | 生产构建                                | 发布前 / verify 末步 |

`pnpm run verify` 实际顺序（[`scripts/verify.mjs`](./scripts/verify.mjs)）：

`lint` → `layers` → `typecheck` → `typecheck:node` → `format` → `test` → `spec` → `build`

**仓库里没有的东西不要写进文档当已实现**：Playwright / e2e、独立 `db:reset`、OpenAPI 导出。Mock 种子刷新页面即回初始。

TypeScript 钉在 **6.x**（typescript-eslint 尚未跟 TS 7）；升编译器前先确认 lint 仍绿。

---

## 模块接入流水线

不要跳步；每步用括号内命令自检。

1. **开 change**：`/change <module>` → `proposal.md` / `tasks.md` / `specs/<module>/spec.md`（员工 `EMP-*`，采购单 `PO-*`）。
2. **契约**：`src/kit/http/contracts.ts` 增加实体与 filters，导出类型。
3. **Mock**：`src/kit/http/mock/handlers/<module>.ts` 实现并注册；补契约测试。
4. **Module 切片**：`src/modules/<module>/` 下 `api.ts`、`columns.tsx`、`form.tsx`、`hooks.ts`。
5. **页面**：`src/pages/<module>/` list，接 list hook + PagedTable + BoundForm。
6. **入口**：路由 + 侧栏（含角色裁剪）。
7. **收口**：schema 单测 + 列表集成测；（e2e 若尚未接入则勿宣称）→ `pnpm run verify`。

### 改契约时的短路径

`schema → 失败测试 → handler → 前端类型 → pnpm run verify`  
反序几乎必然「编译期看起来对、运行期 500」。

---

## 合并前核对

- [ ] `pnpm run verify` 全绿
- [ ] 新逻辑有测；故意改坏实现时测会红
- [ ] 三态与可读错误文案就绪
- [ ] URL 能还原筛选；刷新不丢
- [ ] viewer（审计只读）无写入口，写接口仍 403
- [ ] 无新增 `any` / `ts-ignore` / 无说明的 `eslint-disable`
- [ ] 无跨 module import
- [ ] 主路径可键盘完成，焦点可见
- [ ] 契约变更已有请求/响应覆盖
- [ ] 需求变更：openspec tasks 已勾、spec delta 已写
- [ ] 提交信息合规，diff 无夹带

---

## 演示账号（勿改）

种子：`src/kit/http/mock/seed.ts`。

| 角色       | 邮箱                   | 密码       |
| ---------- | ---------------------- | ---------- |
| 运营负责人 | ops.lead@acme-erp.test | Lead#Ops9x |
| 审计只读   | audit.ro@acme-erp.test | Audit#Ro48 |

---

## 歧义怎么处理

- 契约含糊：先改 schema，在提交说明写清假设，不私自加字段。
- 规格没写到：change 里标「待确认」，按最小切片推进。
- 测试与实现打架：先判定谁错，把结论写进 commit message。
