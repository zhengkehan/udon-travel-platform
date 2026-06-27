import { Controller, Get, Post, Inject, Body, Query } from '@midwayjs/core';
import { Validate } from '@midwayjs/validate';
import { OrderService } from '../../service/order';
import { CreateOrderDTO, MyOrdersDTO } from '../../dto/order';

/**
 * 小程序端 — 订单接口
 */
@Controller('/app/order')
export class AppOrderController {
  @Inject()
  orderService: OrderService;

  @Post('/create')
  @Validate()
  async create(@Body() body: CreateOrderDTO) {
    return this.orderService.create(body);
  }

  @Get('/my')
  @Validate()
  async myOrders(@Query() query: MyOrdersDTO) {
    return this.orderService.myOrders(
      query.userId,
      query.page,
      query.pageSize,
      query.status
    );
  }
}
