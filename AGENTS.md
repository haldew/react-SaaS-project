# AGENTS.md

本文件是 AI 编码代理（Claude Code / Codex / Cursor）与人类协作者的唯一入口。
改代码前先读第 3、4、5 节；新增业务模块按第 6 节走。

## 1. 项目

内部**采购协同台**：维护**员工（Employees）**与**采购单（Purchase Orders）**。SPA，无 SSR。
无真实后端：MSW 按 [Zod 契约](./src/kit/http/contracts.ts) 拦截 `/api/*`；`VITE_API_MODE=http` 时可切同契约 HTTP 服务。

- 业务范围：[docs/plan/A-scope.md](./docs/plan/A-scope.md)
- 业务规则：[openspec/project.md](./openspec/project.md)
- 架构与复用：[docs/plan/B-layers.md](./docs/plan/B-layers.md)
- API 契约：[docs/plan/C-http-shapes.md](./docs/plan/C-http-shapes.md)
- Harness：[docs/plan/D-agent-gates.md](./docs/plan/D-agent-gates.md)
- 需求追溯：[docs/traceability.md](./docs/traceability.md)
- 技术选型：[docs/adr/0001-tech-stack.md](./docs/adr/0001-tech-stack.md)

演示账号（mock，种子见 `src/kit/http/mock/seed.ts`）：

| 角色       | 邮箱                   | 密码       |
| ---------- | ---------------------- | ---------- |
| 运营负责人 | ops.lead@acme-erp.test | Lead#Ops9x |
| 审计只读   | audit.ro@acme-erp.test | Audit#Ro48 |

## 2. 命令

包管理器固定 **pnpm**（见 `package.json` 的 `packageManager`），锁文件为 `pnpm-lock.yaml`。不要混用 npm。

| 命令                     | 作用                                                            | 何时跑             |
| ------------------------ | --------------------------------------------------------------- | ------------------ |
| `pnpm run dev`           | 启动（默认 mock）                                               | 开发               |
| `pnpm run verify`        | format + lint + boundaries + typecheck + test + spec + build    | **每次提交前必跑** |
| `pnpm run test`          | Vitest                                                          | 改逻辑时           |
| `pnpm run lint`          | ESLint（含 boundaries、禁组件 `fetch`）                         | 改结构时           |
| `pnpm run spec:validate` | `openspec validate --strict` + 需求 ID 追溯（同 `spec:strict`） | 改需求后           |

> **已实现的 verify 步骤**见 [`scripts/verify.mjs`](./scripts/verify.mjs)：`lint` → `layers` → `typecheck` → `typecheck:node` → `format` → `test` → `spec` → `build`。
>
> **规划中、尚未接入**：e2e / Playwright、独立 `db:reset`。不要把未落地的命令写进「已实现」清单。刷新页面即可重置 mock 种子。

> TypeScript 固定在 6.x：typescript-eslint 尚不支持 TS 7。升级前先确认 lint 能过。

## 3. 目录与依赖方向

```
src/app → src/pages → src/modules/* → src/shared
```

依赖只能向下。`kit` 不认识 `modules`；`modules` 之间禁止互相 import；`feature` 不得反向依赖 `app`。
由 `eslint-plugin-boundaries` + `scripts/check-layers.mjs` 强制，违反即门禁失败。

```
src/app             路由、Provider、布局、守卫
src/pages           路由级页面，只做编排（员工 / 采购单 UI 仍待补齐）
src/features        auth / employees / purchase-orders：api、列、表单、hooks
src/shared          ui 封装、api 客户端、mock、lib、config
docs/adr            决策（为什么）
docs/plan           设计稿（怎么想）
.claude/commands    slash 工作流契约
openspec            规格与变更（做什么）
```

## 4. 硬规则（Must）

1. 所有 HTTP 走 `src/kit/http/request.ts`。组件、hook 里出现 `fetch` / `axios` 即错。
2. 新接口顺序：改 schema → 改 mock handler → 跑契约/相关测试 → 再写 UI。禁止先写 UI 再补契约。
3. 列表用 `kit/ui/paged-table`；表单用 `kit/ui/bound-form`（组件落地后）。扩展靠加 props，禁止在 feature 里复制一份。
4. 用户可见数据区必须覆盖 loading / empty / error；error 可重试。
5. 筛选、分页、排序写入 URL；默认值不写入。
6. 金额一律整数分（`amountCents`）；展示统一工具；禁止业务代码浮点乘除金额。
7. 表单校验只写 Zod，不写 antd `rules`；服务端 422 用同一套字段映射回填。
8. 跨模块逻辑放 `kit/lib`，先有两个调用点再抽取（见 [ADR 0003](./docs/adr/0003-reuse-boundary.md)）。
9. 提交用 Conventional Commits，一个提交只做一件事。
10. 新增依赖须在提交说明写清「为什么现有方案不够」。
11. 修 bug 必须补一条会失败的测试。
12. 改了需求后同步 OpenSpec change 的 `tasks.md` 与 spec delta。

## 5. 禁止（Never）

- 在组件里 `fetch`、引入 `axios`、在 `useEffect` 里手写请求。
- `any`、`@ts-ignore`、`eslint-disable`（确有必要时同一行写明原因，并在 review 说明）。
- 用 `useEffect` 把 Query 数据同步到本地 state；派生值用计算或选择器。
- 复制粘贴表格/表单实现来「先跑通」。
- 为了让测试通过而改断言（测试本身错要先说明证据）。
- 直接改 mock 数据绕过校验逻辑。
- 引入第二套样式体系（Tailwind / CSS-in-JS 混用）。
- 使用 `@ant-design/pro-components`（ProTable/ProForm）。
- 使用 unplugin 自动导入；一律显式 import。
- 提交 `console.log`、注释掉的代码、未使用的导出。
- 做配置驱动 CRUD DSL / 万能引擎。

## 6. 新增一个业务模块（7 步）

1. `/change <module>`：开 OpenSpec change（引入后），写 `proposal.md`、`tasks.md`、`specs/<module>/spec.md`（稳定需求 ID，如 `EMP-01`、`PO-01`）。
2. 在 `src/kit/http/contracts.ts` 加实体与 filters schema，导出类型。
3. 在 `src/kit/http/mock/handlers/<module>.ts` 实现端点并注册；补契约测试。
4. 在 `src/modules/<module>/` 建 `api.ts`、`columns.tsx`、`form.tsx`、`hooks.ts`。
5. 在 `src/pages/<module>/` 建 list 页，接 list hook + PagedTable + BoundForm。
6. 加路由与侧边栏入口（含角色判断）。
7. 补 schema 单测、列表集成测、（规划）e2e happy path；跑 `pnpm run verify`。

## 7. 改契约的顺序

schema → 失败测试 → handler → 前端类型 → `pnpm run verify`。
顺序反了会出现「类型对但运行时 500」。

## 8. Definition of Done（提交前逐条打勾）

- [ ] `pnpm run verify` 全绿
- [ ] 新逻辑有测试，且手动改坏实现时测试会红
- [ ] 三态齐全，错误文案对用户可读
- [ ] URL 状态可还原，刷新不丢筛选
- [ ] 权限：viewer（审计只读）看不到写入口，接口层也拒绝
- [ ] 无新增 `any` / `ts-ignore` / `eslint-disable`
- [ ] 无跨 module import（lint 已保证）
- [ ] 键盘可完成主要操作，焦点可见
- [ ] 改了契约：相关请求/响应测试已覆盖
- [ ] 改了需求：openspec tasks 已勾选、spec delta 已更新
- [ ] 提交信息符合规范，diff 内无无关改动

## 9. 已知陷阱

- **AntD 6**：Modal/Drawer 销毁属性、`Form.validateFields` reject 结构与 5.x 不同；结论记在 [ADR 0002](./docs/adr/0002-antd-version.md)。
- **AntD 静态方法**：`message` / `modal` / `notification` 必须经 `App.useApp()`，直接 import 会丢主题与 locale。
- **MSW**：`.env.production` 固定 `VITE_API_MODE=http`，故 `pnpm run build && pnpm preview` 默认无 mock；演示 mock 构建时显式 `VITE_API_MODE=mock`。
- **MSW worker**：`public/mockServiceWorker.js` 必须提交；升级 msw 后跑 `pnpm exec msw init public`。
- **React Router 7**：`useSearchParams` 值为字符串，分页参数须 `Number()` 后再进 schema。
- **TanStack Query v5**：`onSuccess` 已从 `useQuery` 移除，提示放 mutation。
- **金额**：输入按「元」、存储按「分」，转换只放在统一 Money 组件两处。
- **删除员工**：存在未取消采购单时返回 `409 EMPLOYEE_HAS_ORDERS`，不级联删除（EMP-03）。
- **采购单状态机**：仅允许契约定义的边；非法流转 `409 INVALID_TRANSITION`（PO-02）。

## 10. 不确定时

- 契约有歧义：先改 schema，在提交说明写明假设，不私自扩字段。
- 需求没覆盖：在 change 里加「待确认」，按最小实现推进。
- 测试与实现冲突：先确认哪个错，把判断写进 commit message。
