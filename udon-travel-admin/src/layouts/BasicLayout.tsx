import { useState, useEffect, useMemo } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Button, Breadcrumb, Avatar, Dropdown, theme } from 'antd'
import type { MenuProps } from 'antd'
import {
  DashboardOutlined,
  EnvironmentOutlined,
  ShoppingCartOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  HomeOutlined,
} from '@ant-design/icons'
import { removeToken } from '../utils/auth'

const { Header, Sider, Content } = Layout

// ==================== 常量 ====================

/** 侧边菜单 */
const MENU_ITEMS: Required<MenuProps>['items'] = [
  { key: '/dashboard', icon: <DashboardOutlined />,     label: '数据看板' },
  { key: '/line',      icon: <EnvironmentOutlined />,   label: '线路管理' },
  { key: '/order',     icon: <ShoppingCartOutlined />,   label: '订单管理' },
]

/** 路由 → 面包屑名 */
const BREADCRUMB_MAP: Record<string, string> = {
  '/dashboard': '数据看板',
  '/line':      '线路管理',
  '/order':     '订单管理',
}

// ==================== 组件 ====================

/**
 * 管理后台基础布局
 *
 * - 左侧可折叠菜单（Logo + 三个入口）
 * - 顶部 Header（折叠按钮 + 面包屑 + 用户头像下拉）
 * - 内容区 <Outlet />
 * - 响应式：窗口 < 768px 时自动收起侧栏
 */
export default function BasicLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { token: themeToken } = theme.useToken()

  // ==================== 响应式 ====================

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 768) {
        setCollapsed(true)
      }
    }
    onResize() // 首次执行
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // ==================== 菜单 ====================

  /** 从 location 提取第一级路径作为选中 key */
  const selectedKey = '/' + location.pathname.split('/').filter(Boolean)[0]

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key)
  }

  // ==================== 面包屑 ====================

  const breadcrumbItems = useMemo(() => {
    const items = [{ title: <><HomeOutlined /> 首页</> }]
    const name = BREADCRUMB_MAP[selectedKey]
    if (name) items.push({ title: <span>{name}</span> })
    return items
  }, [selectedKey])

  // ==================== 用户下拉 ====================

  const userMenuItems: Required<MenuProps>['items'] = [
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
  ]

  const handleUserMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'logout') {
      removeToken()
      navigate('/login')
    }
  }

  // ==================== 渲染 ====================

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* ========== 左侧菜单 ========== */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="dark"
        width={220}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 10,
        }}
      >
        {/* Logo */}
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            paddingLeft: collapsed ? 0 : 24,
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <EnvironmentOutlined style={{ fontSize: 22, color: '#667eea' }} />
          {!collapsed && (
            <span
              style={{
                marginLeft: 12,
                color: '#fff',
                fontSize: 16,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                letterSpacing: 1,
              }}
            >
              乌东文旅管理后台
            </span>
          )}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={MENU_ITEMS}
          onClick={handleMenuClick}
          style={{ borderRight: 0, marginTop: 4 }}
        />
      </Sider>

      {/* ========== 右侧主体 ========== */}
      <Layout
        style={{
          marginLeft: collapsed ? 80 : 220,
          transition: 'margin-left 0.2s',
        }}
      >
        {/* ──── Header ──── */}
        <Header
          style={{
            padding: '0 20px',
            background: themeToken.colorBgContainer,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            position: 'sticky',
            top: 0,
            zIndex: 9,
            height: 64,
          }}
        >
          {/* 左侧：折叠按钮 + 面包屑 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed((v) => !v)}
              style={{ fontSize: 16 }}
            />
            <Breadcrumb items={breadcrumbItems} />
          </div>

          {/* 右侧：用户下拉 */}
          <Dropdown
            menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
            placement="bottomRight"
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: 8,
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.04)'
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'transparent'
              }}
            >
              <Avatar size={32} icon={<UserOutlined />} style={{ background: '#667eea' }} />
              <span style={{ fontSize: 14, color: themeToken.colorText }}>
                管理员
              </span>
            </div>
          </Dropdown>
        </Header>

        {/* ──── 内容区 ──── */}
        <Content
          style={{
            margin: 16,
            padding: 24,
            background: themeToken.colorBgContainer,
            borderRadius: 8,
            minHeight: 280,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
