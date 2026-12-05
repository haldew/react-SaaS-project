import { Space } from 'antd'
import type { ReactNode } from 'react'

export function ModuleLead({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div
      className="app-module-lead"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 16,
      }}
    >
      <div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <Space wrap>{actions}</Space> : null}
    </div>
  )
}
