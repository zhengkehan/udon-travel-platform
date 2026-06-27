import { Rule, RuleType } from '@midwayjs/validate';

/**
 * 小程序端 — 创建订单
 */
export class CreateOrderDTO {
  @Rule(RuleType.string().required().length(36))
  lineId: string;

  @Rule(RuleType.string().required().length(36))
  userId: string;

  @Rule(RuleType.number().integer().required().valid(1, 2))
  ticketType: number;

  @Rule(RuleType.number().integer().required().min(1).max(999))
  quantity: number;

  @Rule(RuleType.string().required().max(32))
  contactName: string;

  @Rule(RuleType.string().required().pattern(/^1[3-9]\d{9}$/))
  contactPhone: string;
}

/**
 * 小程序端 — 我的订单列表
 */
export class MyOrdersDTO {
  @Rule(RuleType.string().required().length(36))
  userId: string;

  @Rule(RuleType.number().integer().min(1).default(1))
  page: number;

  @Rule(RuleType.number().integer().min(1).max(100).default(10))
  pageSize: number;

  @Rule(RuleType.number().integer().optional().valid(0, 1, 2, 3))
  status?: number;
}

/**
 * 管理端 — 全部订单列表
 */
export class AdminOrderListDTO {
  @Rule(RuleType.number().integer().min(1).default(1))
  page: number;

  @Rule(RuleType.number().integer().min(1).max(100).default(10))
  pageSize: number;

  @Rule(RuleType.number().integer().optional().valid(0, 1, 2, 3))
  status?: number;

  @Rule(RuleType.string().optional().allow(''))
  orderNo?: string;
}
