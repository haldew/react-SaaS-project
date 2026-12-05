import { Layout, Menu, Space, Tag, Button, Typography } from 'antd'
import { LogoutOutlined, ShoppingOutlined, TeamOutlined } from '@ant-design/icons'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useCurrentUser, useLogout } from '@/modules/auth/hooks'

const { Header, Sider, Content } = Layout

export function AppLayout() {
  const location = useLocation()
  const { data } = useCurrentUser()
  const logout = useLogout()

  const selectedKey = location.pathname.startsWith('/purchase-orders')
    ? '/purchase-orders'
    : '/employees'
  const items = [
    {
      key: '/employees',
      icon: <TeamOutlined />,
      label: <Link to="/employees">员工</Link>,
    },
    {
      key: '/purchase-orders',
      icon: <ShoppingOutlined />,
      label: <Link to="/purchase-orders">采购单</Link>,
    },
  ]

  return (
    <Layout className="app-shell">
      <Sider className="app-sider" theme="light" width={232} breakpoint="lg" collapsedWidth={64}>
        <div className="app-brand">
          <span className="app-brand__mark" aria-hidden />
          <Typography.Text className="app-brand__text">SaaS Admin</Typography.Text>
        </div>
        <Menu className="app-sider-menu" mode="inline" selectedKeys={[selectedKey]} items={items} />
      </Sider>
      <Layout>
        <Header className="app-header">
          <Space size={12}>
            <span className="app-header__user">{data?.user.name ?? '未登录'}</span>
            <Tag
              color={
                data?.user.role === 'admin'
                  ? 'blue'
                  : data?.user.role === 'buyer'
                    ? 'cyan'
                    : 'default'
              }
              bordered={false}
            >
              {data?.user.role === 'admin'
                ? '管理员'
                : data?.user.role === 'buyer'
                  ? '采购员'
                  : '只读'}
            </Tag>
            <Button
              icon={<LogoutOutlined />}
              onClick={() => logout.mutate()}
              loading={logout.isPending}
            >
              退出
            </Button>
          </Space>
        </Header>
        <Content className="app-content">
          <div className="app-page">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
