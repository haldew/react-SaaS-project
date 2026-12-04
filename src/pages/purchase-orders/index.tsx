import { Alert, Button, Space, Typography } from 'antd'
import { useCanWritePurchaseOrders } from '@/modules/auth/hooks'

/** 占位页：采购单 CRUD 在后续提交实现；写入口先按角色裁剪。 */
export default function PurchaseOrdersPage() {
  const canWrite = useCanWritePurchaseOrders()

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          采购单
        </Typography.Title>
        {canWrite ? <Button type="primary">新建采购单</Button> : null}
      </Space>
      <Alert
        type="info"
        showIcon
        title="模块尚未实现"
        description="采购单列表 / 详情 / 状态流转将在后续提交落地。当前仅提供路由与布局占位。"
      />
      {canWrite ? (
        <Space style={{ marginTop: 16 }}>
          <Button>编辑</Button>
          <Button danger>删除</Button>
          <Button>流转</Button>
        </Space>
      ) : null}
    </div>
  )
}
