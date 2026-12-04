# ADR 0002：Ant Design 6 与相关版本

- 状态：已采纳
- 日期：2026-12-04

## 背景

采购协同台使用 Ant Design 表格/表单/抽屉；npm 主线为 6.x，React 为 19.x。需要明确版本与禁止 Pro 组件的理由。

## 决策

- 使用 **Ant Design 6.x + React 19**（与 `package.json` 锁定一致）。
- **TypeScript 固定 6.0.x**：typescript-eslint 当前不支持 TS 7；升级前必须 lint 先过。
- **不使用** `@ant-design/pro-components`：表格/表单自己薄封装，避免考点被外包。
- 反馈类 API（`message` / `modal` / `notification`）经 `App.useApp()` 获取，禁用静态方法。
- 主题只走 `ConfigProvider` token，不覆盖组件内部样式。

## 实现前核对清单

- [ ] Modal/Drawer 销毁属性名（`destroyOnClose` vs `destroyOnHidden`）
- [ ] `Form.validateFields` reject 结构与 `setFields` 入参
- [ ] Table 分页 / 排序 / rowSelection 类型
- [ ] 默认主题是否 CSS 变量模式

若出现阻塞级不兼容，可退回 5.27.x，分层与复用决策不变。

## 后果

- 正面：跟主版本，答辩可讲版本判断；与主流 React 管理台同族。
- 负面：6.x 资料相对 5.x 少，需一次 API 核对。
- 约束：升级 AntD 前跑 `pnpm run verify` 并手工回归表格、表单、抽屉、提示。
