# 05 测试策略

## 1. 原则

1. **测行为**：断言 URL、行数、错误码文案，不断言内部 setState 细节。
2. **测试是给 AI 的反馈**：写完后手动改坏实现，确认会红。
3. **不追虚高覆盖率**：优先 schema、client、共享 UI、关键业务规则（EMP-03 / PO-02）。
4. **同一套 handlers**：Vitest 用 `msw/node`，浏览器用 `msw/browser`。

## 2. 分层

| 层   | 覆盖对象                                              | 现状                                                          |
| ---- | ----------------------------------------------------- | ------------------------------------------------------------- |
| 单元 | Zod schema、错误归一化、金额/日期工具、状态机         | schema / client / format 等单测已有                           |
| 组件 | PagedTable 三态、BoundForm 422 回填、金额元↔分        | 已落地                                                        |
| 集成 | 列表筛选、CRUD、流转、viewer 403（MSW + RTL）         | `employees.test.tsx` / `purchase-orders.test.tsx` 等已落地    |
| e2e  | 登录、员工/采购单主路径、URL 还原、权限（Playwright） | `e2e/*.spec.ts`（P0+P1 共 12 条）已落地；**不在** `verify` 内 |

## 3. 优先用例（按规则 ID）

| 规则   | 断言要点                                                |
| ------ | ------------------------------------------------------- |
| EMP-01 | 改筛选后 URL 含参数；默认 page/sort 不出现在 query      |
| EMP-02 | 非法姓名/邮箱 → 字段级错误；422 `fields` 回填到同一字段 |
| EMP-03 | 有未取消采购单的员工删除 → 409，列表不变                |
| PO-01  | 提交 body 为分；非法金额进不了 handler                  |
| PO-02  | 合法流转更新状态；非法边 409；approved 不可删           |
| Auth   | 正确凭证拿 token；错误密码 401 且不触发「会话失效」回调 |

当前仓库已有契约 / 组件 / 页面集成测，以及 `e2e/` P0+P1；细则见 [traceability.md](../traceability.md)。

## 4. 基建约定

- 组件测用带 ConfigProvider + `App` + QueryClient + Router 的 `renderWithProviders`（`src/test/utils.tsx`）。
- 集成测走真实 `client` + MSW，不 mock `fetch`。
- e2e 用 role/label/text，不用脆弱 CSS 选择器；需求 ID 写进用例标题；`verify` 不含 e2e。

## 5. DoD 相关

新逻辑必须有测试；禁止为过 CI 而删断言。`pnpm run verify` 的 `test` 步失败即阻断提交。
