import { useEffect, type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntdApp, ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { getToken, requestVoid, setForbiddenHandler } from '@/kit/http/request'

type SaasHttpProbe = {
  getToken: typeof getToken
  requestVoid: typeof requestVoid
}
import { AppErrorBoundary } from './error-boundary'
import { queryClient } from './query-client'

/**
 * AUTH-03：403 只 toast，不清 token、不跳转。
 * 必须挂在 AntdApp 内，才能拿到带主题的 message API。
 */
function ForbiddenToastBridge() {
  const { message } = AntdApp.useApp()

  useEffect(() => {
    setForbiddenHandler(() => {
      message.error('当前角色无权限')
    })
    // e2e AUTH-03：挂同一模块实例，避免 page.evaluate 动态 import 落到另一份 singleton
    const win = window as Window & { __saasHttp?: SaasHttpProbe }
    win.__saasHttp = { getToken, requestVoid }
    return () => {
      setForbiddenHandler(null)
      delete win.__saasHttp
    }
  }, [message])

  return null
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>
        <ForbiddenToastBridge />
        <AppErrorBoundary>
          <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        </AppErrorBoundary>
      </AntdApp>
    </ConfigProvider>
  )
}
