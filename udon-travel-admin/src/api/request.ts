import axios from 'axios'
import { message } from 'antd'
import { getToken, removeToken } from '../utils/auth'

/**
 * 统一 axios 实例
 *
 * — 基地址从 VITE_API_BASE_URL 环境变量读取（开发时为空走 Vite proxy）
 * — 请求拦截器自动注入 Bearer token
 * — 响应拦截器自动解包 { code, data, message } → 只返回 data
 * — 401 自动踢回 /login，其余错误统一 toast
 */
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/',
  timeout: 15_000,
})

// ==================== 请求拦截器 ====================

request.interceptors.request.use((config) => {
  const token = getToken()
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ==================== 响应拦截器 ====================

request.interceptors.response.use(
  (res) => {
    const body = res.data

    // 后端统一返回格式：{ code: 200, data: ..., message: 'success' }
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 200) {
        return body.data // 自动解包 data
      }
      // 业务错误（code !== 200）
      message.error(body.message || '请求失败')
      return Promise.reject(new Error(body.message))
    }

    // 非标准响应，原样返回
    return body
  },
  (err) => {
    if (err.response?.status === 401) {
      removeToken()
      window.location.href = '/login'
    } else if (err.response?.status === 500) {
      message.error('服务器内部错误')
    } else if (err.code === 'ECONNABORTED') {
      message.error('请求超时，请重试')
    } else if (!err.response) {
      message.error('网络异常，请检查后端服务是否启动')
    } else {
      message.error(err.message || '请求异常')
    }
    return Promise.reject(err)
  },
)

export default request
