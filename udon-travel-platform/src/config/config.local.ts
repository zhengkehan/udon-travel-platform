import { MidwayConfig } from '@midwayjs/core';

export default {
  // 本地开发端口
  koa: {
    port: 7001,
  },

  // 开发环境覆盖：开启 SQL 日志 + 自动同步表结构
  typeorm: {
    dataSource: {
      default: {
        logging: true,    // 控制台输出 SQL 语句
        synchronize: true, // 自动根据实体创建/更新表结构
      },
    },
  },

} as MidwayConfig;
