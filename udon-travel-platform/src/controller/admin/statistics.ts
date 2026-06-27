import { Controller, Get } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../../entity/order';
import { TravelLine } from '../../entity/travelLine';
import { User } from '../../entity/user';

@Controller('/admin/statistics')
export class AdminStatisticsController {
  @InjectEntityModel(Order)
  orderModel: Repository<Order>;

  @InjectEntityModel(TravelLine)
  lineModel: Repository<TravelLine>;

  @InjectEntityModel(User)
  userModel: Repository<User>;

  @Get('/')
  async statistics() {
    const [
      totalLines,
      activeLines,
      totalOrders,
      pendingOrders,
      todaySales,
      totalSales,
      totalUsers,
    ] = await Promise.all([
      // 线路总数
      this.lineModel.count(),
      // 上架线路数
      this.lineModel.count({ where: { status: 1 } }),
      // 订单总数
      this.orderModel.count(),
      // 待支付订单
      this.orderModel.count({ where: { status: 0 } }),
      // 今日销售额
      this.orderModel
        .createQueryBuilder('o')
        .select('COALESCE(SUM(o.totalAmount), 0)', 'total')
        .where('DATE(o.createTime) = CURDATE()')
        .andWhere('o.status IN (:...statuses)', { statuses: [1, 2] })
        .getRawOne()
        .then((r) => Number(r.total) || 0),
      // 总销售额
      this.orderModel
        .createQueryBuilder('o')
        .select('COALESCE(SUM(o.totalAmount), 0)', 'total')
        .where('o.status IN (:...statuses)', { statuses: [1, 2] })
        .getRawOne()
        .then((r) => Number(r.total) || 0),
      // 用户总数
      this.userModel.count(),
    ]);

    return {
      totalLines,
      activeLines,
      totalOrders,
      pendingOrders,
      todaySales,
      totalSales,
      totalUsers,
    };
  }
}
