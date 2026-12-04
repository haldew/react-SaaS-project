# auth Specification

## Purpose

三角色（admin / buyer / viewer）的登录、会话保持与资源级写权限：前端按资源隐藏写入口，接口层同样拒绝，确保「隐藏按钮」不是唯一防线，且 403 不打断当前会话。

## Requirements

### Requirement: [AUTH-01] 登录后保持会话

系统 SHALL 提供 mock 登录，返回 token 与用户信息；刷新页面后 MUST 通过 token 恢复会话。
token 失效时 MUST 清理并跳转登录页，登录后回到原地址。

#### Scenario: 刷新保持登录

- **WHEN** 用户登录后刷新页面
- **THEN** 仍处于登录态，直接进入原页面

#### Scenario: token 失效

- **WHEN** 接口返回 401
- **THEN** 清理 token 并跳转 `/login?redirect=<当前地址>`

### Requirement: [AUTH-02] 三角色写权限矩阵

系统 SHALL 支持角色 `admin`（运营负责人）、`buyer`（采购员）、`viewer`（审计只读），并按资源裁剪写入口与接口放行：

| 角色   | 员工写 | 采购单写（含流转/删除，仍受业务规则约束） |
| ------ | ------ | ----------------------------------------- |
| admin  | 放行   | 放行                                      |
| buyer  | 拒绝   | 放行                                      |
| viewer | 拒绝   | 拒绝                                      |

前端 MUST 对无写权限角色不渲染对应新建/编辑/删除/流转入口（非 disabled）。接口层 MUST 对无写权限角色返回 403。写操作使用列表页 Drawer，不存在独立的写操作路由。

#### Scenario: viewer 看不到写入口

- **WHEN** viewer 登录后查看员工或采购单列表
- **THEN** 页面不渲染新建、编辑、删除、流转入口

#### Scenario: viewer 直接调用写接口

- **WHEN** viewer 直接调用 `POST /api/employees` 或 `POST /api/purchase-orders`
- **THEN** 返回 403 `FORBIDDEN`

#### Scenario: buyer 员工只读、采购单可写

- **WHEN** buyer 登录后查看员工列表
- **THEN** 不渲染员工新建/编辑/删除入口
- **AND** 采购单列表仍渲染新建等写入口
- **AND** `POST /api/employees` 返回 403，`POST /api/purchase-orders` 放行

### Requirement: [AUTH-03] 403 不打断当前上下文

系统 SHALL 在收到 403 时只提示「当前角色无权限」，不得清空登录态或跳转。

#### Scenario: viewer 触发写操作

- **WHEN** viewer 通过非常规方式触发写请求并收到 403
- **THEN** 显示提示，页面与登录态保持不变
