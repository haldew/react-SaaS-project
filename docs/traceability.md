# 规格 ↔ 实现对照

OpenSpec 里的稳定需求 ID，应能指到代码与测试。机器侧由 `pnpm run spec:validate`（及 verify 中的 `spec` 步）检查「ID 是否被测试引用」；本表给人扫读。

标注「待补」表示契约/Mock 或共享 UI 已有，页面集成仍可能缺失——以测试文件是否存在为准，勿把规划中的 e2e 写成已覆盖。

| ID      | 要保证的行为                                   | 实现落点                                                  | 测试落点                                                                                  |
| ------- | ---------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| EMP-01  | 员工列表：关键词/部门/状态 + 分页排序进 URL    | Mock `handlers/employees.ts`；URL UI 待补                 | `http-contract.test.ts`；URL 集成测待补                                                   |
| EMP-02  | 员工字段 Zod + 422 映射                        | `contracts.ts`、employees handler、`BoundForm`            | `contracts.test.ts`、`http-contract.test.ts`、`BoundForm.test.tsx`                        |
| EMP-03  | 有未取消采购单时删员工 → `EMPLOYEE_HAS_ORDERS` | `handlers/employees.ts`                                   | `http-contract.test.ts`                                                                   |
| PO-01   | `amountCents`；表单元↔分                       | schema、purchase-orders handler、`YuanField`/`FenDisplay` | `contracts.test.ts`、`http-contract.test.ts`、`YuanField.test.tsx`、`text-format.test.ts` |
| PO-02   | 合法状态边；`approved` 不可删                  | purchase-orders transition/delete                         | `http-contract.test.ts`；UI 动作测待补                                                    |
| AUTH-01 | 登录、会话、401 失效                           | auth module、`guard`/`session`、`client`                 | session/hooks/login/guard/client/contract 等；e2e 未接                                    |
| AUTH-02 | viewer 只读（UI 裁剪 + 写接口 403）            | `useCanWrite`、`RequireRole`、Mock 403                    | 占位页测、`guard.test.tsx`、`http-contract.test.ts`                                       |
| AUTH-03 | 403 不清会话                                   | request forbidden 处理 + toast bridge                     | `request.test.ts`、`requirements.trace.test.ts`、`http-contract.test.ts`                  |

## 进行中的 change

| Change                    | 域              | 备注                                    |
| ------------------------- | --------------- | --------------------------------------- |
| `001-employee-crud`       | employees       | 契约 + Mock 已有，页面待齐              |
| `002-purchase-order-crud` | purchase-orders | 同上                                    |
| `003-rbac-readonly`       | auth            | 会话/守卫/只读裁剪已有；浏览器 e2e 未接 |
