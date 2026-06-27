import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../entity/order';
import { TravelLine } from '../entity/travelLine';

/**
 * 生成订单编号：UD + 年月日时分秒 + 6位随机码
 */
function generateOrderNo(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `UD${y}${m}${d}${hh}${mm}${ss}${rand}`;
}

@Provide()
export class OrderService {
  @InjectEntityModel(Order)
  orderModel: Repository<Order>;

  @InjectEntityModel(TravelLine)
  lineModel: Repository<TravelLine>;

  /**
   * 小程序端 — 创建订单
   * 包含：线路校验 → 库存检查 → 金额计算 → 库存扣减 → 生成订单
   */
  async create(data: {
    lineId: string;
    userId: string;
    ticketType: number; // 1成人 2儿童
    quantity: number;
    contactName: string;
    contactPhone: string;
  }) {
    const { lineId, userId, ticketType, quantity, contactName, contactPhone } =
      data;

    // 1. 查询线路（仅上架）
    const line = await this.lineModel.findOne({
      where: { id: lineId, status: 1 },
    });

    if (!line) {
      throw new Error('线路不存在或已下架');
    }

    // 2. 库存检查
    if (line.stock < quantity) {
      throw new Error('库存不足');
    }

    // 3. 计算金额
    const unitPrice =
      ticketType === 1 ? Number(line.adultPrice) : Number(line.childPrice);
    const totalAmount = +(unitPrice * quantity).toFixed(2);

    // 4. 生成唯一订单编号（最多重试 3 次防碰撞）
    let orderNo = '';
    for (let i = 0; i < 3; i++) {
      orderNo = generateOrderNo();
      const exists = await this.orderModel.findOne({ where: { orderNo } });
      if (!exists) break;
      orderNo = '';
    }
    if (!orderNo) {
      throw new Error('订单号生成失败，请重试');
    }

    // 5. 库存扣减（使用 decrement 原子操作防超卖）
    const result = await this.lineModel.decrement(
      { id: lineId, status: 1 },
      'stock',
      quantity
    );

    if (!result.affected || result.affected === 0) {
      throw new Error('库存扣减失败，请重试');
    }

    // 6. 写入订单
    const order = this.orderModel.create({
      orderNo,
      lineId,
      userId,
      ticketType,
      quantity,
      totalAmount,
      contactName,
      contactPhone,
      status: 0, // 待支付
    });

    return await this.orderModel.save(order);
  }

  /**
   * 小程序端 — 我的订单列表（关联线路信息）
   */
  async myOrders(
    userId: string,
    page: number,
    pageSize: number,
    status?: number
  ) {
    const where: Record<string, any> = { userId };
    if (status !== undefined && status !== null) {
      where.status = status;
    }

    const [list, total] = await this.orderModel.findAndCount({
      where,
      relations: ['travelLine'],
      order: { createTime: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * 管理端 — 全部订单列表（关联线路信息，可按状态/订单号筛选）
   */
  async adminList(
    page: number,
    pageSize: number,
    status?: number,
    orderNo?: string
  ) {
    const where: Record<string, any> = {};
    if (status !== undefined && status !== null) {
      where.status = status;
    }
    if (orderNo) {
      where.orderNo = orderNo;
    }

    const [list, total] = await this.orderModel.findAndCount({
      where,
      relations: ['travelLine'],
      order: { createTime: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }
}
