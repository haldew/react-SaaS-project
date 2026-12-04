import { useState } from 'react'
import { App, Button, Drawer, Input, Select, Space } from 'antd'
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import { isApiError, type ApiError } from '@/kit/http/http-error'
import {
  EMPLOYEE_DEFAULT_FILTERS,
  employeeCreateSchema,
  employeeFiltersSchema,
  type Employee,
  type EmployeeFilters,
} from '@/kit/http/contracts'
import { useCanWriteEmployees } from '@/modules/auth/hooks'
import { buildEmployeeColumns } from '@/modules/employees/columns'
import { DEPARTMENT_OPTIONS, STATUS_OPTIONS } from '@/modules/employees/constants'
import { employeeFields, toEditValues, type EmployeeFormValues } from '@/modules/employees/form'
import { useEmployeeList, useEmployeeMutations } from '@/modules/employees/hooks'
import { useQueryState } from '@/kit/lib/use-query-state'
import { PagedTable, type SortState } from '@/kit/ui/paged-table/PagedTable'
import { QueryToolbar } from '@/kit/ui/query-toolbar/QueryToolbar'
import { ModuleLead } from '@/kit/ui/module-lead/ModuleLead'
import { BoundForm } from '@/kit/ui/bound-form/BoundForm'

type DrawerState = { mode: 'create' } | { mode: 'edit'; employee: Employee } | null

function sortToState(sort: EmployeeFilters['sort']): SortState {
  switch (sort) {
    case 'createdAt':
      return { field: 'createdAt', order: 'asc' }
    case 'name':
      return { field: 'name', order: 'asc' }
    case '-name':
      return { field: 'name', order: 'desc' }
    default:
      return { field: 'createdAt', order: 'desc' }
  }
}

export default function EmployeesPage() {
  const { message, modal } = App.useApp()
  const [filters, setFilters] = useQueryState(employeeFiltersSchema, EMPLOYEE_DEFAULT_FILTERS)
  const { rows, total, status, query } = useEmployeeList(filters)
  const { create, update, remove } = useEmployeeMutations()
  const canWrite = useCanWriteEmployees()

  const [drawer, setDrawer] = useState<DrawerState>(null)

  const columns = buildEmployeeColumns({
    canWrite,
    onEdit: (employee) => setDrawer({ mode: 'edit', employee }),
    onDelete: (employee) => confirmDelete(employee),
  })

  function changeFilters(patch: Partial<EmployeeFilters>): void {
    setFilters({ ...patch, page: patch.page ?? 1 })
  }

  function resetFilters(): void {
    setFilters({
      keyword: undefined,
      department: undefined,
      status: undefined,
      page: 1,
    })
  }

  function confirmDelete(employee: Employee): void {
    modal.confirm({
      title: '删除员工',
      content: `确定删除「${employee.name}」？该操作不可撤销。`,
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        try {
          await remove.mutateAsync(employee.id)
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

  async function handleSubmit(values: EmployeeFormValues): Promise<void> {
    if (drawer?.mode === 'edit') {
      await update.mutateAsync({
        id: drawer.employee.id,
        input: {
          ...values,
          updatedAt: drawer.employee.updatedAt,
        },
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
        title="员工"
        description="维护员工档案；删除前须先处理未取消的采购单"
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
                新建员工
              </Button>
            ) : null}
          </>
        }
      />

      <QueryToolbar onReset={resetFilters}>
        <Input.Search
          key={filters.keyword ?? 'all'}
          allowClear
          placeholder="搜索员工姓名"
          style={{ width: 240 }}
          defaultValue={filters.keyword ?? ''}
          onSearch={(value) => changeFilters({ keyword: value.trim() || undefined, page: 1 })}
        />
        <Select
          allowClear
          placeholder="部门"
          style={{ width: 130 }}
          options={DEPARTMENT_OPTIONS}
          value={filters.department}
          onChange={(value) =>
            changeFilters({ department: value as EmployeeFilters['department'] })
          }
        />
        <Select
          allowClear
          placeholder="状态"
          style={{ width: 120 }}
          options={STATUS_OPTIONS}
          value={filters.status}
          onChange={(value) => changeFilters({ status: value as EmployeeFilters['status'] })}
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
          title: '没有符合条件的员工',
          description: '换个关键词，或清空筛选条件',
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
              ? (`${next.order === 'desc' ? '-' : ''}${next.field}` as EmployeeFilters['sort'])
              : '-createdAt',
          })
        }
      />

      <Drawer
        title={drawer?.mode === 'edit' ? '编辑员工' : '新建员工'}
        size={560}
        open={Boolean(drawer)}
        onClose={() => setDrawer(null)}
        destroyOnHidden
        extra={
          <Space>
            {drawer?.mode === 'edit' ? (
              <span style={{ color: 'rgba(0,0,0,0.45)' }}>ID: {drawer.employee.id}</span>
            ) : null}
          </Space>
        }
      >
        {drawer ? (
          <BoundForm
            key={drawer.mode === 'edit' ? drawer.employee.id : 'create'}
            schema={employeeCreateSchema}
            fields={employeeFields()}
            initialValues={drawer.mode === 'edit' ? toEditValues(drawer.employee) : undefined}
            submitText={drawer.mode === 'edit' ? '保存' : '创建'}
            onSubmit={handleSubmit}
            onCancel={() => setDrawer(null)}
          />
        ) : null}
      </Drawer>
    </>
  )
}
