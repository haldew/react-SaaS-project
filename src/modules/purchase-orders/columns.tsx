import { Button, Space, Tag, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { PurchaseOrder } from '@/kit/http/contracts'
import { formatDateTime } from '@/kit/lib/text-format'
import { FenDisplay } from '@/kit/ui/fen-display/FenDisplay'
import {
  FINAL_STATUSES,
  PO_STATUS_COLORS,
  PO_STATUS_LABELS,
  TRANSITION_ACTIONS,
  type TransitionAction,
} from './constants'

export function buildPurchaseOrderColumns(options: {
  canWrite: boolean
  onEdit: (order: PurchaseOrder) => void
  onDelete: (order: PurchaseOrder) => void
  onTransition: (order: PurchaseOrder, action: TransitionAction) => void
}): ColumnsType<PurchaseOrder> {
  const columns: ColumnsType<PurchaseOrder> = [
    {
      title: '采购单号',
      dataIndex: 'poNo',
      width: 180,
      render: (poNo: string) => <Typography.Text code>{poNo}</Typography.Text>,
    },
    {
      title: '员工',
      dataIndex: ['employee', 'name'],
      width: 120,
    },
    {
      title: '金额',
      dataIndex: 'amountCents',
      width: 130,
      align: 'right',
      sorter: true,
      render: (cents: number) => <FenDisplay cents={cents} />,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: PurchaseOrder['status']) => (
        <Tag color={PO_STATUS_COLORS[status]}>{PO_STATUS_LABELS[status]}</Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 150,
      sorter: true,
      render: (value: string) => formatDateTime(value),
    },
  ]

  if (options.canWrite) {
    columns.push({
      title: '操作',
      key: 'actions',
      width: 260,
      fixed: 'right',
      render: (_, order) => {
        const actions = TRANSITION_ACTIONS[order.status]
        const isFinal = FINAL_STATUSES.includes(order.status)
        return (
          <Space size={0} wrap>
            {actions.map((action) => (
              <Button
                key={action.to}
                type="link"
                size="small"
                onClick={() => options.onTransition(order, action)}
              >
                {action.label}
              </Button>
            ))}
            <Button
              type="link"
              size="small"
              disabled={isFinal}
              onClick={() => options.onEdit(order)}
            >
              编辑
            </Button>
            <Button type="link" size="small" danger onClick={() => options.onDelete(order)}>
              删除
            </Button>
          </Space>
        )
      },
    })
  }

  return columns
}
