import { Controller, Get, Inject, Query } from '@midwayjs/core';
import { Validate } from '@midwayjs/validate';
import { OrderService } from '../../service/order';
import { AdminOrderListDTO } from '../../dto/order';

/**
 * 管理端 — 订单接口
 */
@Controller('/admin/order')
export class AdminOrderController {
  @Inject()
  orderService: OrderService;

  @Get('/list')
  @Validate()
  async list(@Query() query: AdminOrderListDTO) {
    return this.orderService.adminList(
      query.page,
      query.pageSize,
      query.status,
      query.orderNo
    );
  }
}
