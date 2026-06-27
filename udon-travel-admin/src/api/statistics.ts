import request from './request'

// ==================== 类型定义 ====================

/** 看板统计数据 */
export interface DashboardStats {
  totalLines: number       // 累计线路数
  activeLines: number      // 上架线路数
  totalOrders: number      // 今日订单数
  pendingOrders: number    // 待支付订单数
  todaySales: number       // 今日销售额
  totalSales: number       // 总销售额
  totalUsers: number       // 累计用户数
}

/** 近 7 日趋势数据点 */
export interface TrendItem {
  date: string             // MM-DD
  count: number            // 当日订单数
  amount: number           // 当日销售额
}

/** 最新订单（看板用，字段精简） */
export interface RecentOrder {
  orderNo: string
  lineName: string
  contactName: string
  totalAmount: number
  status: number
  createTime: string
}

// ==================== 接口封装 ====================

/**
 * GET /admin/statistics — 今日统计数据
 *
 * 后端需要实现此聚合查询接口，基于已有表做 count / sum。
 * 如果后端未实现，Promise.allSettled 可保证此接口失败不影响页面渲染。
 *
 * @example
 * const stats = await getStatistics()
 * // { totalLines: 12, activeLines: 8, totalOrders: 256, pendingOrders: 3, todaySales: 12800, totalSales: 512000 }
 */
export function getStatistics() {
  return request.get<any, DashboardStats>('/admin/statistics')
}

/**
 * GET /admin/order/list?page=1&pageSize=10 — 最新 10 条订单（看板用）
 */
export function getRecentOrders() {
  return request.get<any, { list: RecentOrder[] }>('/admin/order/list', {
    params: { page: 1, pageSize: 10 },
  })
}

/**
 * GET /admin/statistics/trend — 近 7 日订单趋势
 * 后端暂未实现时，前端使用 mock 数据降级
 */
export function getWeeklyTrend() {
  return request.get<any, TrendItem[]>('/admin/statistics/trend')
}
