import type { PurchaseOrder } from '@/kit/http/contracts'
import type { TransitionTarget } from './api'

export const PO_STATUS_LABELS: Record<PurchaseOrder['status'], string> = {
  draft: '草稿',
  submitted: '已提交',
  approved: '已批准',
  rejected: '已驳回',
  cancelled: '已取消',
}

export const PO_STATUS_OPTIONS = Object.entries(PO_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}))

export const PO_STATUS_COLORS: Record<PurchaseOrder['status'], string> = {
  draft: 'default',
  submitted: 'processing',
  approved: 'green',
  rejected: 'orange',
  cancelled: 'red',
}

export type TransitionAction = { to: TransitionTarget; label: string }

/** 只暴露当前状态允许的动作，与 mock/服务端状态机一致（PO-02） */
export const TRANSITION_ACTIONS: Record<PurchaseOrder['status'], TransitionAction[]> = {
  draft: [{ to: 'submitted', label: '提交' }],
  submitted: [
    { to: 'approved', label: '批准' },
    { to: 'rejected', label: '驳回' },
    { to: 'cancelled', label: '取消' },
  ],
  approved: [],
  rejected: [],
  cancelled: [],
}

export const FINAL_STATUSES: PurchaseOrder['status'][] = ['approved', 'rejected', 'cancelled']
