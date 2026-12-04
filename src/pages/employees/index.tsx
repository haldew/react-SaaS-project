import { Alert, Typography } from 'antd'

/** 占位页：员工 CRUD 在后续提交实现 */
export default function EmployeesPage() {
  return (
    <div>
      <Typography.Title level={3}>员工</Typography.Title>
      <Alert
        type="info"
        showIcon
        title="模块尚未实现"
        description="员工列表 / 详情 / 表单将在后续提交落地。当前仅提供路由与布局占位。"
      />
    </div>
  )
}
