import { useState } from 'react'
import type { ZodError } from 'zod'
import { Alert, App, Button, Card, Form, Input, Space, Typography } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { isApiError } from '@/kit/http/http-error'
import { loginBodySchema } from '@/kit/http/contracts'
import { useLogin } from '@/modules/auth/hooks'

type LoginValues = Record<string, string>

/** 只允许站内相对路径，避免开放重定向。 */
function safeRedirect(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/employees'
  return raw
}

function zodErrorToFields(error: ZodError): Array<{ name: string; errors: string[] }> {
  const grouped = new Map<string, string[]>()
  for (const issue of error.issues) {
    const name = issue.path.map(String).join('.') || '_'
    grouped.set(name, [...(grouped.get(name) ?? []), issue.message])
  }
  return [...grouped.entries()].map(([name, errors]) => ({ name, errors }))
}

export default function LoginPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const login = useLogin()
  const { message } = App.useApp()
  const [form] = Form.useForm<LoginValues>()
  const [error, setError] = useState<string | null>(null)

  const redirect = safeRedirect(params.get('redirect'))

  async function submit(values: LoginValues): Promise<void> {
    setError(null)
    const parsed = loginBodySchema.safeParse({
      email: values.email ?? '',
      password: values.password ?? '',
    })
    if (!parsed.success) {
      form.setFields(zodErrorToFields(parsed.error))
      return
    }
    try {
      const result = await login.mutateAsync(parsed.data)
      message.success(`欢迎，${result.user.name}`)
      void navigate(redirect, { replace: true })
    } catch (caught) {
      setError(isApiError(caught) ? caught.message : '登录失败，请稍后重试')
    }
  }

  async function quickLogin(role: 'admin' | 'buyer' | 'viewer'): Promise<void> {
    const credentials = {
      admin: { email: 'ops.lead@acme-erp.test', password: 'Lead#Ops9x' },
      buyer: { email: 'buyer.po@acme-erp.test', password: 'Buyer#Po27x' },
      viewer: { email: 'audit.ro@acme-erp.test', password: 'Audit#Ro48' },
    }[role]
    form.setFieldsValue(credentials)
    await form.submit()
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5f5f5',
      }}
    >
      <Card style={{ width: 380 }}>
        <Typography.Title level={4} style={{ marginBottom: 4 }}>
          采购协同台
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 24 }}>
          使用预置采购账号快速进入
        </Typography.Paragraph>

        {error ? <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} /> : null}

        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="email" label="邮箱" initialValue="ops.lead@acme-erp.test">
            <Input autoComplete="username" />
          </Form.Item>
          <Form.Item name="password" label="密码" initialValue="Lead#Ops9x">
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={login.isPending}>
            登录
          </Button>
        </Form>

        <Space style={{ marginTop: 16, justifyContent: 'center', width: '100%' }}>
          <Button size="small" onClick={() => void quickLogin('admin')}>
            运营负责人
          </Button>
          <Button size="small" onClick={() => void quickLogin('buyer')}>
            采购员
          </Button>
          <Button size="small" onClick={() => void quickLogin('viewer')}>
            审计只读
          </Button>
        </Space>
      </Card>
    </div>
  )
}
