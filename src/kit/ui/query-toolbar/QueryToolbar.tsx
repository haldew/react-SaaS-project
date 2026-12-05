import { Button, Space } from 'antd'
import type { ReactNode } from 'react'

export function QueryToolbar({
  children,
  onReset,
  extra,
}: {
  children: ReactNode
  onReset?: () => void
  extra?: ReactNode
}) {
  return (
    <div className="app-query-toolbar">
      <Space wrap size={12}>
        {children}
      </Space>
      <Space style={{ marginLeft: 'auto' }}>
        {extra}
        {onReset ? <Button onClick={onReset}>重置</Button> : null}
      </Space>
    </div>
  )
}
