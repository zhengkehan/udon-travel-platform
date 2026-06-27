import request from './request'

// ==================== 类型定义 ====================

/** 订单实体（对应 order 表） */
export interface Order {
  id: string
  orderNo: string          // UD + 时间戳 + 随机码
  lineId: string           // 关联线路 ID
  userId: string           // 下单用户 ID
  ticketType: number       // 1 = 成人票  2 = 儿童票
  quantity: number         // 购买数量
  totalAmount: number      // 总金额（decimal 10,2）
  contactName: string      // 联系人姓名
  contactPhone: string     // 联系人手机号
  status: number           // 0待支付 1已支付 2已核销 3已取消
  createTime: string       // 创建时间
  /** ManyToOne 关联的线路信息 */
  travelLine: {
    id: string
    name: string
    description: string
    adultPrice: string
    childPrice: string
    stock: number
    departureDate: string
    coverImage: string
    status: number
    createTime: string
    updateTime: string
  }
}

/** 分页响应 */
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/** 订单列表查询参数 */
export interface OrderListParams {
  page: number
  pageSize: number
  status?: number          // 0待支付 1已支付 2已核销 3已取消
  orderNo?: string         // 精确匹配订单编号
}

// ==================== 接口封装 ====================

/**
 * GET /admin/order/list — 订单列表（分页 + 状态筛选 + 编号搜索）
 *
 * @example
 * const { list, total } = await getOrderList({ page: 1, pageSize: 10 })
 * const { list } = await getOrderList({ page: 1, pageSize: 10, status: 0 })
 * const { list } = await getOrderList({ page: 1, pageSize: 10, orderNo: 'UD2026...' })
 */
export function getOrderList(params: OrderListParams) {
  return request.get<any, PageResult<Order>>('/admin/order/list', { params })
}
