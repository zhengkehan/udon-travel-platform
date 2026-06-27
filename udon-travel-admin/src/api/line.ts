import request from './request'

// ==================== 类型定义 ====================

/** 线路实体（对应 travel_line 表） */
export interface TravelLine {
  id: string
  name: string              // 线路名称
  description: string       // 线路描述
  adultPrice: number        // 成人票价（decimal 10,2）
  childPrice: number        // 儿童票价（decimal 10,2）
  stock: number             // 剩余库存
  departureDate: string     // 出发日期 YYYY-MM-DD
  coverImage: string        // 封面图片 URL
  status: number            // 0 = 下架  1 = 上架
  createTime: string        // 创建时间
  updateTime: string        // 更新时间
}

/** 分页响应 */
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/** 线路列表查询参数 */
export interface LineListParams {
  page: number
  pageSize: number
  keyword?: string     // 按名称模糊搜索
  status?: number      // 0 下架 / 1 上架 / 不传查全部
}

/** 创建线路参数 */
export interface CreateLineParams {
  name: string
  description?: string
  adultPrice: number
  childPrice: number
  stock: number
  departureDate?: string
  coverImage?: string
  status: number        // 0 | 1
}

/** 更新线路参数（id 必填，其余可选） */
export interface UpdateLineParams extends Partial<CreateLineParams> {
  id: string
}

// ==================== 接口封装 ====================

/**
 * GET /admin/line/list — 线路列表（分页 + 关键词 + 状态下拉）
 *
 * @example
 * const { list, total } = await getLineList({ page: 1, pageSize: 10 })
 * const { list } = await getLineList({ page: 1, pageSize: 10, keyword: '桂林', status: 1 })
 */
export function getLineList(params: LineListParams) {
  return request.get<any, PageResult<TravelLine>>('/admin/line/list', { params })
}

/**
 * POST /admin/line/create — 创建线路
 *
 * @example
 * await createLine({ name: '桂林3日游', adultPrice: 1280, childPrice: 680, stock: 100, status: 1 })
 */
export function createLine(data: CreateLineParams) {
  return request.post<any, TravelLine>('/admin/line/create', data)
}

/**
 * PUT /admin/line/update — 更新线路（id 在 body 中）
 *
 * @example
 * await updateLine({ id: 'xxx', name: '新名称', stock: 200 })
 */
export function updateLine(data: UpdateLineParams) {
  return request.put<any, TravelLine>('/admin/line/update', data)
}

/**
 * DELETE /admin/line/delete?id=xxx — 删除线路
 *
 * @example
 * await deleteLine('1fa39f57-...')
 */
export function deleteLine(id: string) {
  return request.delete<any, { success: boolean }>('/admin/line/delete', { params: { id } })
}
