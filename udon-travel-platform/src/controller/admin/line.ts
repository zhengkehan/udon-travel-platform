import {
  Controller,
  Get,
  Post,
  Put,
  Del,
  Inject,
  Body,
  Query,
} from '@midwayjs/core';
import { Validate } from '@midwayjs/validate';
import { LineService } from '../../service/line';
import {
  AdminLineListDTO,
  CreateLineDTO,
  UpdateLineDTO,
} from '../../dto/line';

/**
 * 管理端 — 线路接口
 */
@Controller('/admin/line')
export class AdminLineController {
  @Inject()
  lineService: LineService;

  @Get('/list')
  @Validate()
  async list(@Query() query: AdminLineListDTO) {
    return this.lineService.adminList(
      query.page,
      query.pageSize,
      query.keyword,
      query.status
    );
  }

  @Post('/create')
  @Validate()
  async create(@Body() body: CreateLineDTO) {
    return this.lineService.create(body);
  }

  @Put('/update')
  @Validate()
  async update(@Body() body: UpdateLineDTO) {
    const { id, ...data } = body;
    return this.lineService.update(id, data);
  }

  @Del('/delete')
  @Validate()
  async delete(@Query('id') id: string) {
    return this.lineService.delete(id);
  }
}
