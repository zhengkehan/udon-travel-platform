import { Rule, RuleType } from '@midwayjs/validate';

/**
 * 小程序端 — 线路列表查询
 */
export class LineListDTO {
  @Rule(RuleType.number().integer().min(1).default(1))
  page: number;

  @Rule(RuleType.number().integer().min(1).max(100).default(10))
  pageSize: number;

  @Rule(RuleType.string().optional().allow(''))
  keyword?: string;
}

/**
 * 小程序端 — 线路详情
 */
export class LineDetailDTO {
  @Rule(RuleType.string().required())
  id: string;
}

/**
 * 管理端 — 创建线路
 */
export class CreateLineDTO {
  @Rule(RuleType.string().required().max(128))
  name: string;

  @Rule(RuleType.string().optional().allow(''))
  description?: string;

  @Rule(RuleType.number().required().min(0).max(99999999.99))
  adultPrice: number;

  @Rule(RuleType.number().required().min(0).max(99999999.99))
  childPrice: number;

  @Rule(RuleType.number().integer().required().min(0).max(999999))
  stock: number;

  @Rule(RuleType.string().optional().allow(''))
  departureDate?: string;

  @Rule(RuleType.string().optional().allow(''))
  coverImage?: string;

  @Rule(RuleType.number().integer().valid(0, 1).default(1))
  status: number;
}

/**
 * 管理端 — 更新线路
 */
export class UpdateLineDTO {
  @Rule(RuleType.string().required())
  id: string;

  @Rule(RuleType.string().optional().max(128))
  name?: string;

  @Rule(RuleType.string().optional().allow(''))
  description?: string;

  @Rule(RuleType.number().optional().min(0).max(99999999.99))
  adultPrice?: number;

  @Rule(RuleType.number().optional().min(0).max(99999999.99))
  childPrice?: number;

  @Rule(RuleType.number().integer().optional().min(0).max(999999))
  stock?: number;

  @Rule(RuleType.string().optional().allow(''))
  departureDate?: string;

  @Rule(RuleType.string().optional().allow(''))
  coverImage?: string;

  @Rule(RuleType.number().integer().optional().valid(0, 1))
  status?: number;
}

/**
 * 管理端 — 线路列表（含下架）
 */
export class AdminLineListDTO {
  @Rule(RuleType.number().integer().min(1).default(1))
  page: number;

  @Rule(RuleType.number().integer().min(1).max(100).default(10))
  pageSize: number;

  @Rule(RuleType.string().optional().allow(''))
  keyword?: string;

  @Rule(RuleType.number().integer().optional().valid(0, 1))
  status?: number;
}
