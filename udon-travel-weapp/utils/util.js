/**
 * 格式化金额
 * @param {number|string} v - 金额
 * @returns {string} ¥1280.00
 */
export function formatPrice(v) {
  const num = Number(v)
  if (isNaN(num)) return '¥0.00'
  return '¥' + num.toFixed(2)
}

/**
 * 格式化日期
 * @param {string|Date} d - 日期
 * @returns {string} 2026-08-15
 */
export function formatDate(d) {
  if (!d) return ''
  const date = new Date(d)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * 格式化时间
 * @param {string|Date} d - 日期
 * @returns {string} 2026-06-27 14:05:46
 */
export function formatDateTime(d) {
  if (!d) return ''
  const date = new Date(d)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  const ss = String(date.getSeconds()).padStart(2, '0')
  return `${y}-${m}-${day} ${hh}:${mm}:${ss}`
}

/**
 * 订单状态文本
 * @param {number} status - 0待支付 1已支付 2已核销 3已取消
 */
export function orderStatusText(status) {
  const map = {
    0: '待支付',
    1: '已支付',
    2: '已核销',
    3: '已取消',
  }
  return map[status] || '未知'
}

/**
 * 票种文本
 * @param {number} type - 1成人 2儿童
 */
export function ticketTypeText(type) {
  return type === 1 ? '成人票' : '儿童票'
}

/**
 * 手机号脱敏
 * @param {string} phone - 13800138000
 * @returns {string} 138****8000
 */
export function maskPhone(phone) {
  if (!phone || phone.length !== 11) return phone
  return phone.slice(0, 3) + '****' + phone.slice(7)
}
