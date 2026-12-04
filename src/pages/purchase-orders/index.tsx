import { Alert, Typography } from 'antd'

/** 占位页：采购单 CRUD 在后续提交实现 */
export default function PurchaseOrdersPage() {
  return (
    <div>
      <Typography.Title level={3}>采购单</Typography.Title>
      <Alert
        type="info"
        showIcon
        title="模块尚未实现"
        description="采购单列表 / 详情 / 状态流转将在后续提交落地。当前仅提供路由与布局占位。"
      />
    </div>
  )
}
