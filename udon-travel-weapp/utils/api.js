/**
 * 统一请求封装
 *
 * 后端地址   : http://127.0.0.1:7001
 * 统一返回格式: { code: 200, data: ..., message: 'success' }
 *
 * 用法示例
 *   import { getLineList, getLineDetail, createOrder, getMyOrders } from '../../utils/api'
 *   const res = await getLineList(1, 10, '桂林')
 *   // res = { list: [...], total: 3, page: 1, pageSize: 10, totalPages: 1 }
 */

const BASE_URL = 'http://127.0.0.1:7001'

// ==================== 全局 loading 计数器 ====================
// 多个请求并发时，只显示一个 loading；全部完成后自动隐藏。

let _loadingCount = 0

function showLoading(msg = '加载中…') {
  if (_loadingCount === 0) {
    wx.showLoading({ title: msg, mask: true })
  }
  _loadingCount++
}

function hideLoading() {
  _loadingCount = Math.max(0, _loadingCount - 1)
  if (_loadingCount === 0) {
    wx.hideLoading()
  }
}

// ==================== 核心请求函数 ====================

/**
 * 发起 HTTP 请求
 *
 * @param {string}  path    - 接口路径，以 / 开头  例：'/app/line/list'
 * @param {string}  method  - GET | POST | PUT | DELETE
 * @param {object}  data    - 请求体（POST / PUT 时传入）
 * @param {object}  params  - URL 查询参数，自动拼接到 ? 后面，忽略 undefined / null / '' 值
 * @param {object}  options - { loading: true, loadingMsg: '…', toast: true }
 * @returns {Promise<any>}  - 自动解包，直接返回 data 字段
 */
function request(path, method = 'GET', data = {}, params = {}, options = {}) {
  const {
    loading = false,
    loadingMsg = '加载中…',
    toast = true,
  } = options

  // 显示 loading
  if (loading) showLoading(loadingMsg)

  return new Promise((resolve, reject) => {
    // -------- 构建 URL --------
    let url = BASE_URL + path
    const parts = []

    for (const key of Object.keys(params)) {
      const val = params[key]
      // 自动过滤空值
      if (val !== undefined && val !== null && val !== '') {
        parts.push(`${key}=${encodeURIComponent(val)}`)
      }
    }

    if (parts.length > 0) {
      url += '?' + parts.join('&')
    }

    // -------- 发起请求 --------
    wx.request({
      url,
      method,
      header: {
        'Content-Type': 'application/json',
      },
      data: method === 'GET' ? undefined : data,

      success(res) {
        // HTTP 状态码异常
        if (res.statusCode < 200 || res.statusCode >= 300) {
          if (toast) {
            wx.showToast({
              title: `服务器错误 (${res.statusCode})`,
              icon: 'none',
              duration: 2000,
            })
          }
          reject(new Error(`HTTP ${res.statusCode}`))
          return
        }

        const body = res.data

        // -------- 统一解析 { code, data, message } --------
        if (body && typeof body === 'object' && typeof body.code === 'number') {
          if (body.code === 200) {
            resolve(body.data)            // ✅ 自动解包，调用方直接拿 data
          } else {
            if (toast) {
              wx.showToast({
                title: body.message || '请求失败',
                icon: 'none',
                duration: 2500,
              })
            }
            reject(new Error(body.message || '请求失败'))
          }
        } else {
          // 非标准格式，原样返回
          resolve(body)
        }
      },

      fail(err) {
        if (toast) {
          wx.showToast({
            title: '网络异常，请检查网络',
            icon: 'none',
            duration: 2000,
          })
        }
        reject(err)
      },
    })
  }).finally(() => {
    // 无论成功失败，都关闭 loading
    if (loading) hideLoading()
  })
}

// ==================== 线路接口 ====================

/**
 * GET /app/line/list — 上架线路列表
 *
 * @param {number}  [page=1]        - 页码
 * @param {number}  [pageSize=10]   - 每页条数（最大 100）
 * @param {string}  [keyword='']    - 关键词搜索（线路名称模糊匹配）
 * @param {string}  [departureDate] - 出发日期筛选（YYYY-MM-DD）
 * @param {boolean} [loading=false] - 是否显示全局 loading
 * @returns {Promise<{list:Array, total:number, page:number, pageSize:number, totalPages:number}>}
 */
export function getLineList(page = 1, pageSize = 10, keyword = '', departureDate, loading = false) {
  return request('/app/line/list', 'GET', {}, { page, pageSize, keyword, departureDate }, { loading, loadingMsg: '加载线路…' })
}

/**
 * GET /app/line/detail — 线路详情（仅上架线路可查）
 *
 * @param {string}  id - 线路 UUID（36 位）
 * @param {boolean} [loading=true] - 是否显示全局 loading
 * @returns {Promise<{id:string, name:string, description:string, adultPrice:string, childPrice:string, stock:number, departureDate:string, coverImage:string, status:number}>}
 */
export function getLineDetail(id, loading = true) {
  return request('/app/line/detail', 'GET', {}, { id }, { loading, loadingMsg: '加载详情…' })
}

// ==================== 订单接口 ====================

/**
 * POST /app/order/create — 创建订单
 *
 * 后端处理流程：查线路 → 验库存 → 算金额 → 扣库存（decrement 原子操作）→ 写订单
 * 订单编号格式：UD + 年月日时分秒 + 6 位随机码（例：UD20260627140546V6AVM2）
 *
 * @param {object}  data
 * @param {string}  data.lineId       - 线路 UUID（36 位）
 * @param {string}  data.userId       - 用户 UUID（36 位）
 * @param {number}  data.ticketType   - 票种：1 = 成人票  2 = 儿童票
 * @param {number}  data.quantity     - 数量（1 - 999）
 * @param {string}  data.contactName  - 联系人姓名（最长 32 字）
 * @param {string}  data.contactPhone - 联系人手机号（1[3-9]xxxxxxxxx）
 * @param {boolean} [loading=true]    - 是否显示全局 loading
 * @returns {Promise<{orderNo:string, lineId:string, userId:string, ticketType:number, quantity:number, totalAmount:number, contactName:string, contactPhone:string, status:number, id:string, createTime:string}>}
 */
export function createOrder(data, loading = true) {
  return request('/app/order/create', 'POST', data, {}, { loading, loadingMsg: '提交订单…' })
}

/**
 * GET /app/order/my — 我的订单列表（关联线路信息）
 *
 * @param {string}  userId    - 用户 UUID（36 位）
 * @param {number}  [page=1]  - 页码
 * @param {number}  [pageSize=10] - 每页条数
 * @param {number}  [status]  - 订单状态：0 = 待支付  1 = 已支付  2 = 已核销  3 = 已取消  不传 = 全部
 * @param {boolean} [loading=true] - 是否显示全局 loading
 * @returns {Promise<{list:Array, total:number, page:number, pageSize:number, totalPages:number}>}
 *
 * 返回值 list 中每条订单都包含关联的 travelLine 对象：
 * {
 *   ...order,
 *   travelLine: { id, name, description, adultPrice, childPrice, stock, departureDate, coverImage, status, createTime, updateTime }
 * }
 */
export function getMyOrders(userId, page = 1, pageSize = 10, status, loading = true) {
  return request('/app/order/my', 'GET', {}, { userId, page, pageSize, status }, { loading, loadingMsg: '加载订单…' })
}

// ==================== 默认导出 ====================

export default {
  getLineList,
  getLineDetail,
  createOrder,
  getMyOrders,
}
