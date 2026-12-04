import { useState } from 'react'
import { App, Button, Drawer, Input, Select } from 'antd'
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { isApiError, type ApiError } from '@/kit/http/http-error'
import {
  PURCHASE_ORDER_DEFAULT_FILTERS,
  purchaseOrderCreateSchema,
  purchaseOrderFiltersSchema,
  type PurchaseOrder,
  type PurchaseOrderFilters,
} from '@/kit/http/contracts'
import { employeesApi } from '@/modules/employees/api'
import { useCanWritePurchaseOrders } from '@/modules/auth/hooks'
import { buildPurchaseOrderColumns } from '@/modules/purchase-orders/columns'
import { PO_STATUS_OPTIONS, type TransitionAction } from '@/modules/purchase-orders/constants'
import {
  purchaseOrderFields,
  toEditValues,
  type PurchaseOrderFormValues,
} from '@/modules/purchase-orders/form'
import { usePurchaseOrderList, usePurchaseOrderMutations } from '@/modules/purchase-orders/hooks'
import { useQueryState } from '@/kit/lib/use-query-state'
import { PagedTable, type SortState } from '@/kit/ui/paged-table/PagedTable'
import { QueryToolbar } from '@/kit/ui/query-toolbar/QueryToolbar'
import { ModuleLead } from '@/kit/ui/module-lead/ModuleLead'
import { BoundForm } from '@/kit/ui/bound-form/BoundForm'

type DrawerState = { mode: 'create' } | { mode: 'edit'; order: PurchaseOrder } | null

function sortToState(sort: PurchaseOrderFilters['sort']): SortState {
  switch (sort) {
    case 'createdAt':
      return { field: 'createdAt', order: 'asc' }
    case 'amountCents':
      return { field: 'amountCents', order: 'asc' }
    case '-amountCents':
      return { field: 'amountCents', order: 'desc' }
    default:
      return { field: 'createdAt', order: 'desc' }
  }
}

export default function PurchaseOrdersPage() {
  const { message, modal } = App.useApp()
  const [filters, setFilters] = useQueryState(
    purchaseOrderFiltersSchema,
    PURCHASE_ORDER_DEFAULT_FILTERS,
  )
  const { rows, total, status, query } = usePurchaseOrderList(filters)
  const { create, update, remove, transition } = usePurchaseOrderMutations()
  const canWrite = useCanWritePurchaseOrders()

  const employeeOptionsQuery = useQuery({
    queryKey: ['employees', 'filter-options'],
    queryFn: () => employeesApi.options(''),
    staleTime: 60_000,
  })

  const [drawer, setDrawer] = useState<DrawerState>(null)

  const columns = buildPurchaseOrderColumns({
    canWrite,
    onEdit: (order) => setDrawer({ mode: 'edit', order }),
    onDelete: (order) => confirmDelete(order),
    onTransition: (order, action) => confirmTransition(order, action),
  })

  function changeFilters(patch: Partial<PurchaseOrderFilters>): void {
    setFilters({ ...patch, page: patch.page ?? 1 })
  }

  function resetFilters(): void {
    setFilters({
      keyword: undefined,
      status: undefined,
      employeeId: undefined,
      page: 1,
    })
  }

  function confirmTransition(order: PurchaseOrder, action: TransitionAction): void {
    modal.confirm({
      title: action.label,
      content: `确定对采购单 ${order.poNo} 执行「${action.label}」？`,
      okText: action.label,
      cancelText: '取消',
      onOk: async () => {
        try {
          await transition.mutateAsync({ id: order.id, to: action.to })
          message.success(`${action.label}成功`)
        } catch (error) {
          message.error(isApiError(error) ? error.message : '操作失败，请稍后重试')
        }
      },
    })
  }

  function confirmDelete(order: PurchaseOrder): void {
    modal.confirm({
      title: '删除采购单',
      content: `确定删除采购单 ${order.poNo}？该操作不可撤销。`,
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        try {
          await remove.mutateAsync(order.id)
          message.success('已删除')
          if (rows.length === 1 && filters.page > 1) {
            setFilters({ page: filters.page - 1 })
          }
        } catch (error) {
          message.error(isApiError(error) ? error.message : '删除失败，请稍后重试')
        }
      },
    })
  }

  async function handleSubmit(values: PurchaseOrderFormValues): Promise<void> {
    if (drawer?.mode === 'edit') {
      await update.mutateAsync({
        id: drawer.order.id,
        input: { ...values, updatedAt: drawer.order.updatedAt },
      })
      message.success('已保存')
    } else {
      await create.mutateAsync(values)
      message.success('已创建')
    }
    setDrawer(null)
  }

  return (
    <>
      <ModuleLead
        title="采购单"
        description="金额以分为单位存储；状态只能按状态机流转，已批准不可删除"
        actions={
          <>
            <Button icon={<ReloadOutlined />} onClick={() => void query.refetch()}>
              刷新
            </Button>
            {canWrite ? (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setDrawer({ mode: 'create' })}
              >
                新建采购单
              </Button>
            ) : null}
          </>
        }
      />

      <QueryToolbar onReset={resetFilters}>
        <Input.Search
          key={filters.keyword ?? 'all'}
          allowClear
          placeholder="搜索单号或员工"
          style={{ width: 240 }}
          defaultValue={filters.keyword ?? ''}
          onSearch={(value) => changeFilters({ keyword: value.trim() || undefined, page: 1 })}
        />
        <Select
          allowClear
          placeholder="状态"
          style={{ width: 130 }}
          options={PO_STATUS_OPTIONS}
          value={filters.status}
          onChange={(value) => changeFilters({ status: value as PurchaseOrderFilters['status'] })}
        />
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          placeholder="员工"
          style={{ width: 160 }}
          options={employeeOptionsQuery.data ?? []}
          value={filters.employeeId}
          onChange={(value) => changeFilters({ employeeId: value || undefined })}
        />
      </QueryToolbar>

      <PagedTable
        columns={columns}
        rows={rows}
        rowKey="id"
        status={status}
        error={query.error as ApiError | null}
        onRetry={() => void query.refetch()}
        empty={{
          title: '没有符合条件的采购单',
          description: '换个状态、员工或关键词试试',
          action: <Button onClick={resetFilters}>清空筛选</Button>,
        }}
        pagination={{
          page: filters.page,
          pageSize: filters.pageSize,
          total,
          onChange: (page, pageSize) => setFilters({ page, pageSize }),
        }}
        sort={sortToState(filters.sort)}
        onSortChange={(next) =>
          setFilters({
            page: 1,
            sort: next
              ? (`${next.order === 'desc' ? '-' : ''}${next.field}` as PurchaseOrderFilters['sort'])
              : '-createdAt',
          })
        }
      />

      <Drawer
        title={drawer?.mode === 'edit' ? '编辑采购单' : '新建采购单'}
        size={560}
        open={Boolean(drawer)}
        onClose={() => setDrawer(null)}
        destroyOnHidden
      >
        {drawer ? (
          <BoundForm
            key={drawer.mode === 'edit' ? drawer.order.id : 'create'}
            schema={purchaseOrderCreateSchema}
            fields={purchaseOrderFields()}
            initialValues={drawer.mode === 'edit' ? toEditValues(drawer.order) : undefined}
            submitText={drawer.mode === 'edit' ? '保存' : '创建'}
            onSubmit={handleSubmit}
            onCancel={() => setDrawer(null)}
          />
        ) : null}
      </Drawer>
    </>
  )
}
