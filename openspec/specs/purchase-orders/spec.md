# purchase-orders Specification

## Purpose

由员工发起与跟进采购单：列表筛选、整数分金额、员工快照，以及严格的状态机与删除限制。状态只能沿 draft→submitted→approved|rejected|cancelled 固定路径流转，终态只读。

## Requirements

### Requirement: [PO-01] 采购单金额使用整数分

系统 SHALL 以 `amountCents`（1–100,000,000）存储与传输金额；表单以元输入、提交时转换为分。
非法金额 MUST 被 Zod 拒绝。员工必须存在且为 active，否则返回 422 `EMPLOYEE_INACTIVE`。

#### Scenario: 金额输入 1234.56 元

- **WHEN** 用户在金额框输入 1234.56 并提交
- **THEN** 请求体为 `amountCents: 123456`

#### Scenario: 给 inactive 员工建单

- **WHEN** 提交指向 inactive 员工的建单请求
- **THEN** 返回 422 `EMPLOYEE_INACTIVE`，表单定位到员工字段

### Requirement: [PO-02] 状态机与删除保护

系统 SHALL 只允许 draft→submitted、submitted→approved|rejected|cancelled；其余返回 409 `INVALID_TRANSITION`。
编辑接口 MUST NOT 接受 status 字段。`approved` 采购单不可删除（409 `PURCHASE_ORDER_APPROVED`）；终态只读。

#### Scenario: 草稿直接批准

- **WHEN** 对 draft 采购单调用 `transition { to: 'approved' }`
- **THEN** 返回 409 `INVALID_TRANSITION`，状态不变

#### Scenario: 提交后批准

- **WHEN** 对 submitted 采购单调用 `transition { to: 'approved' }`
- **THEN** 状态变为 approved

#### Scenario: 删除已批准采购单

- **WHEN** 用户删除 approved 采购单
- **THEN** 返回 409 `PURCHASE_ORDER_APPROVED`，单据仍然存在
