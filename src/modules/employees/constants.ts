import type { Employee } from '@/kit/http/contracts'

export const DEPARTMENT_LABELS: Record<Employee['department'], string> = {
  engineering: '工程',
  ops: '运营',
  finance: '财务',
  hr: '人事',
  other: '其他',
}

export const STATUS_LABELS: Record<Employee['status'], string> = {
  active: '在职',
  inactive: '停用',
}

export const DEPARTMENT_OPTIONS = Object.entries(DEPARTMENT_LABELS).map(([value, label]) => ({
  value,
  label,
}))

export const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}))
