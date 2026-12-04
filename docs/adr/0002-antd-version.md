# ADR 0002：Ant Design 主版本

- 状态：已采纳
- 日期：2026-12-04

## 问题

采购协同台的列表、抽屉表单、反馈条都建立在 Ant Design 上。npm 主线已是 6.x，React 19 亦为主线——跟 6 还是锁 5？Pro 组件能不能省事直接上？

## 选项

| 方案                                     | 说明                             |
| ---------------------------------------- | -------------------------------- |
| A. AntD 5.27.x LTS 心态                  | 资料多，API 熟；与最新生态略脱节 |
| B. AntD 6.x + React 19                   | 跟主版本；需核对 breaking        |
| C. AntD 6 + `@ant-design/pro-components` | 少写样板；复用/分层考点被吃掉    |

## 选择

**B**：`antd` 6.x + React 19，与 `package.json` 锁定一致。

附带决议：

- TypeScript **6.0.x**：typescript-eslint 尚不支持 TS 7；升 TS 前 lint 必须先绿。
- **不上** ProComponents；表格/表单自己薄封装（呼应 ADR 0003）。
- `message` / `modal` / `notification` 只经 `App.useApp()`；禁用静态方法（丢主题/locale）。
- 主题只调 `ConfigProvider` token，不打补丁改组件内部 DOM 样式。

采购隐喻：仓库管理系统升级到新货架规格（AntD 6）可以，但不要直接买「全自动立体仓」（Pro），否则说不清货怎么码。

## 放弃证据

- 锁死 5.x：短期省事，答辩难以解释「为何回避主线」。
- Pro：`PagedTable` / `BoundForm` / 抽取时机本身是交付物；Pro 会让审查无从下手。

## 实现前核对（升级或大改 UI 时重做）

- [ ] Modal/Drawer 销毁属性（`destroyOnClose` vs `destroyOnHidden`）
- [ ] `Form.validateFields` reject 形状与 `setFields`
- [ ] Table 分页 / 排序 / rowSelection 类型
- [ ] 默认主题是否 CSS 变量模式

## 回滚

出现阻塞级不兼容 → 退回 **5.27.x**；分层、Zod 契约、MSW、复用边界（ADR 0001/0003）不随 UI 大版本回滚而推翻。回滚前保留一次失败的 `pnpm run verify` 日志作证据。

## 后果

- 利：与主流 React 管理台同族；可讲清版本判断。
- 弊：6.x 中文资料少于 5；需要一次 API 核对成本。
- 约束：升 AntD 前跑通 `pnpm run verify`，并手测表格、表单、抽屉、toast。
