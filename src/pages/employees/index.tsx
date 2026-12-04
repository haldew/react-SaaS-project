import { Alert, Button, Space, Typography } from 'antd'
import { useCanWriteEmployees } from '@/modules/auth/hooks'

/** 占位页：员工 CRUD 在后续提交实现；写入口先按角色裁剪。 */
export default function EmployeesPage() {
  const canWrite = useCanWriteEmployees()

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          员工
        </Typography.Title>
        {canWrite ? <Button type="primary">新建员工</Button> : null}
      </Space>
      <Alert
        type="info"
        showIcon
        title="模块尚未实现"
        description="员工列表 / 详情 / 表单将在后续提交落地。当前仅提供路由与布局占位。"
      />
      {canWrite ? (
        <Space style={{ marginTop: 16 }}>
          <Button>编辑</Button>
          <Button danger>删除</Button>
        </Space>
      ) : null}
    </div>
  )
}
