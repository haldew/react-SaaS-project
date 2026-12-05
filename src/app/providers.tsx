import { useEffect, type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntdApp, ConfigProvider, theme as antdTheme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { getToken, requestVoid, setForbiddenHandler } from '@/kit/http/request'

type SaasHttpProbe = {
  getToken: typeof getToken
  requestVoid: typeof requestVoid
}
import { AppErrorBoundary } from './error-boundary'
import { queryClient } from './query-client'

const appTheme = {
  algorithm: antdTheme.defaultAlgorithm,
  token: {
    colorPrimary: '#2563eb',
    colorInfo: '#2563eb',
    colorSuccess: '#16a34a',
    colorWarning: '#d97706',
    colorError: '#dc2626',
    colorText: '#1e293b',
    colorTextSecondary: '#64748b',
    colorBorder: '#e5e9ef',
    colorBorderSecondary: '#eef2f6',
    colorBgLayout: '#f3f5f8',
    colorBgContainer: '#ffffff',
    borderRadius: 8,
    fontFamily: "'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
    controlHeight: 36,
  },
  components: {
    Layout: {
      headerBg: 'transparent',
      siderBg: '#ffffff',
      bodyBg: '#f3f5f8',
      headerHeight: 56,
      headerPadding: '0 24px',
    },
    Menu: {
      itemBorderRadius: 8,
      itemMarginInline: 0,
      itemHeight: 40,
    },
    Card: {
      borderRadiusLG: 14,
    },
    Table: {
      headerBg: '#f8fafc',
      headerColor: '#64748b',
      rowHoverBg: '#f8fafc',
      borderColor: '#eef2f6',
    },
    Button: {
      primaryShadow: '0 1px 2px rgba(37, 99, 235, 0.18)',
    },
  },
}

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
    <ConfigProvider locale={zhCN} theme={appTheme}>
      <AntdApp>
        <ForbiddenToastBridge />
        <AppErrorBoundary>
          <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        </AppErrorBoundary>
      </AntdApp>
    </ConfigProvider>
  )
}
