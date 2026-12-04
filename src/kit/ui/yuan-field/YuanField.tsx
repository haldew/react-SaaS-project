import { InputNumber } from 'antd'

/**
 * 表单按「元」展示，模型按「分」存储（PO-01）。
 * Form.Item 注入 value/onChange，这里只做单位换算。
 */
export function YuanField({
  id,
  value,
  onChange,
  placeholder,
}: {
  id?: string
  value?: number
  onChange?: (value: number | undefined) => void
  placeholder?: string
}) {
  return (
    <InputNumber
      id={id}
      style={{ width: '100%' }}
      min={0}
      precision={2}
      prefix="¥"
      placeholder={placeholder ?? '0.00'}
      value={value === undefined || value === null ? undefined : value / 100}
      onChange={(next) => onChange?.(next === null ? undefined : Math.round(next * 100))}
    />
  )
}
