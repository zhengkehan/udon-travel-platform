import { Controller, Get, Inject, Query } from '@midwayjs/core';
import { Validate } from '@midwayjs/validate';
import { LineService } from '../../service/line';
import { LineListDTO, LineDetailDTO } from '../../dto/line';

/**
 * 小程序端 — 线路接口
 */
@Controller('/app/line')
export class AppLineController {
  @Inject()
  lineService: LineService;

  @Get('/list')
  @Validate()
  async list(@Query() query: LineListDTO) {
    return this.lineService.list(query.page, query.pageSize, query.keyword);
  }

  @Get('/detail')
  @Validate()
  async detail(@Query() query: LineDetailDTO) {
    return this.lineService.detail(query.id);
  }
}
