import 'dotenv/config'; // 必须在最顶部加载 .env

import { Configuration, App } from '@midwayjs/core';
import * as koa from '@midwayjs/koa';
import * as validate from '@midwayjs/validate';
import * as info from '@midwayjs/info';
import * as typeorm from '@midwayjs/typeorm';
// TODO: 安装 Redis 后取消注释
// import * as redis from '@midwayjs/redis';
import * as jwt from '@midwayjs/jwt';
import { join } from 'path';
import { ReportMiddleware } from './middleware/report.middleware';
import { ResponseMiddleware } from './middleware/response';

@Configuration({
  imports: [
    // 核心框架
    koa,
    validate,

    // 数据库与缓存
    typeorm, // TypeORM 数据库 ORM
    // redis,   // Redis 缓存 （本地未安装，暂时关闭）

    // 鉴权
    jwt,     // JWT 令牌

    // 本地调试信息面板
    {
      component: info,
      enabledEnvironment: ['local'],
    },
  ],
  importConfigs: [join(__dirname, './config')],
})
export class MainConfiguration {
  @App('koa')
  app: koa.Application;

  async onReady() {
    // 注册全局中间件
    this.app.useMiddleware([ResponseMiddleware, ReportMiddleware]);

    // 可按需开启全局异常过滤器
    // this.app.useFilter([NotFoundFilter, DefaultErrorFilter]);
  }
}
