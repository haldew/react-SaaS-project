import { Badge, Button, Space, Tag, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { Employee } from '@/kit/http/contracts'
import { formatDateTime } from '@/kit/lib/text-format'
import { DEPARTMENT_LABELS, STATUS_LABELS } from './constants'

export function buildEmployeeColumns(options: {
  canWrite: boolean
  onEdit: (employee: Employee) => void
  onDelete: (employee: Employee) => void
}): ColumnsType<Employee> {
  const columns: ColumnsType<Employee> = [
    {
      title: '姓名',
      dataIndex: 'name',
      sorter: true,
      render: (name: string, row) => (
        <div>
          <div>{name}</div>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {row.email}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: '部门',
      dataIndex: 'department',
      width: 100,
      render: (department: Employee['department']) => <Tag>{DEPARTMENT_LABELS[department]}</Tag>,
    },
    {
      title: '职位',
      dataIndex: 'title',
      width: 140,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: Employee['status']) => (
        <Badge status={status === 'active' ? 'success' : 'default'} text={STATUS_LABELS[status]} />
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
      width: 120,
      fixed: 'right',
      render: (_, row) => (
        <Space size={0}>
          <Button type="link" size="small" onClick={() => options.onEdit(row)}>
            编辑
          </Button>
          <Button type="link" size="small" danger onClick={() => options.onDelete(row)}>
            删除
          </Button>
        </Space>
      ),
    })
  }

  return columns
}
