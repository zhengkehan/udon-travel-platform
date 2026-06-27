import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ConfigProvider, App as AntdApp } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import BasicLayout from './layouts/BasicLayout'
import LoginPage from './pages/Login'
import DashboardPage from './pages/Dashboard'
import LinePage from './pages/Line'
import OrderPage from './pages/Order'
import { isLoggedIn } from './utils/auth'

// ==================== 路由守卫 ====================

/**
 * 路由守卫组件
 * 检查 localStorage 中是否存在 token（由登录页 setToken 写入）
 * 未登录 → 302 重定向到 /login
 */
function RequireAuth({ children }: { children: React.ReactNode }) {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

// ==================== 应用根组件 ====================

/**
 * 应用根组件 — 路由表
 *
 * 路由结构：
 *   /login            登录页（公开，无需登录）
 *   /                 管理后台（需登录，BasicLayout 包裹）
 *     /dashboard      数据看板
 *     /line           线路管理
 *     /order          订单管理
 *   *                 兜底 → 跳转 /
 */
export default function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#667eea',
          borderRadius: 8,
        },
      }}
    >
      <AntdApp>
        <Routes>
          {/* ========== 登录页 ========== */}
          <Route path="/login" element={<LoginPage />} />

          {/* ========== 管理后台 ========== */}
          <Route
            path="/"
            element={
              <RequireAuth>
                <BasicLayout />
              </RequireAuth>
            }
          >
            {/* 默认跳转到数据看板 */}
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="line" element={<LinePage />} />
            <Route path="order" element={<OrderPage />} />
          </Route>

          {/* ========== 未匹配路由 → 首页 ========== */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AntdApp>
    </ConfigProvider>
  )
}
