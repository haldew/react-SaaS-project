import { describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { z } from 'zod'
import { ApiError } from '@/kit/http/http-error'
import { BoundForm } from './BoundForm'
import type { FieldConfig } from './types'
import { renderWithProviders } from '@/test/utils'

type Values = { name: string }

const schema = z.object({ name: z.string().trim().min(2, '姓名至少 2 个字') })
const fields: FieldConfig<Values>[] = [
  { kind: 'text', name: 'name', label: '姓名', required: true },
]

describe('BoundForm', () => {
  it('空提交被 Zod 拦住，不调用 onSubmit [EMP-02]', async () => {
    const onSubmit = vi.fn()
    renderWithProviders(<BoundForm schema={schema} fields={fields} onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('button', { name: /保\s*存/ }))

    expect(await screen.findByText('姓名至少 2 个字')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('合法输入提交 Zod 解析后的值', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderWithProviders(<BoundForm schema={schema} fields={fields} onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('姓名'), '  陈一  ')
    await userEvent.click(screen.getByRole('button', { name: /保\s*存/ }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: '陈一' }))
  })

  it('服务端 422 字段错误回填到表单 [EMP-02]', async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(
        new ApiError(422, 'VALIDATION_ERROR', '表单校验失败', { fields: { name: '姓名已被占用' } }),
      )
    renderWithProviders(<BoundForm schema={schema} fields={fields} onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('姓名'), '陈一')
    await userEvent.click(screen.getByRole('button', { name: /保\s*存/ }))

    expect(await screen.findByText('姓名已被占用')).toBeInTheDocument()
    expect(screen.getByText('表单校验失败')).toBeInTheDocument()
  })
})
