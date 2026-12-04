import { formatCents } from '@/kit/lib/text-format'

/** 展示整数分金额；转换只允许在 FenDisplay / YuanField */
export function FenDisplay({ cents }: { cents: number | null | undefined }) {
  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatCents(cents)}</span>
}
