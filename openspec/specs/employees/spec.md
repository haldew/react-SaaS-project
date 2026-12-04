# employees Specification

## Purpose

维护员工档案：分页查询与筛选、创建、编辑、删除（未取消采购单关联保护），以及基于角色的写权限。员工是采购单的前置依赖，删除必须被未取消采购单保护，且不做级联删除。

## Requirements

### Requirement: [EMP-01] 员工列表 URL 筛选与分页

系统 SHALL 提供分页的员工列表，支持按关键词（匹配姓名）、部门、状态筛选，并支持排序。
筛选、分页、排序条件 MUST 保存在 URL 查询参数中；默认值 MUST NOT 写入 query。刷新与分享链接后状态可还原。

#### Scenario: 按关键词与部门筛选

- **WHEN** 用户输入关键词「Ada」并选择部门「engineering」
- **THEN** 列表只显示姓名包含「Ada」且部门为 engineering 的员工
- **AND** URL 包含 `keyword` 与 `department` 参数

#### Scenario: 刷新后筛选条件保留

- **WHEN** 用户在筛选后的页面刷新浏览器
- **THEN** 列表使用相同的筛选、分页、排序参数重新请求

#### Scenario: 非法分页参数

- **WHEN** URL 中 `page=abc`
- **THEN** 前端回落到第 1 页而不是白屏

### Requirement: [EMP-02] 员工字段统一 Zod 校验

系统 SHALL 校验员工姓名（≥2 字）、邮箱格式等，并在服务端返回字段级错误时回填到对应表单项。
校验规则 MUST 只在 Zod schema 中定义一次；422 与前端使用同一套字段映射。

#### Scenario: 姓名过短

- **WHEN** 用户提交姓名不足 2 个字
- **THEN** 表单阻止提交并在姓名字段下显示校验文案

#### Scenario: 服务端字段错误回填

- **WHEN** 服务端返回 422 且 `fields.email` 有值
- **THEN** 邮箱表单项显示该错误，抽屉不关闭

### Requirement: [EMP-03] 删除员工须受未取消采购单保护

系统 SHALL 在员工存在**未取消**（status ≠ cancelled）的采购单时拒绝删除，返回 409 `EMPLOYEE_HAS_ORDERS` 与单数，不做级联删除。
删除成功后，若当前页已空，前端 MUST 回退到上一页。

#### Scenario: 删除仍有未取消采购单的员工

- **WHEN** 用户删除一个有 2 张未取消采购单的员工
- **THEN** 接口返回 409，`details` 含采购单数量
- **AND** 列表数据不变

#### Scenario: 删除无未取消采购单的员工

- **WHEN** 用户删除一个没有未取消采购单的员工
- **THEN** 接口返回 204，列表刷新后不再出现该员工
