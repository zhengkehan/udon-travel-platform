import { MidwayConfig } from '@midwayjs/core';

export default {
  // 用于 Cookie 签名的密钥，生产环境请更换
  keys: ['udon-travel-cookie-secret'],

  // Koa 框架配置
  koa: {
    port: Number(process.env.APP_PORT) || 7001,
  },

  // ==================== TypeORM 数据库配置 ====================
  typeorm: {
    dataSource: {
      default: {
        type: 'mysql',
        host: process.env.MYSQL_HOST || '127.0.0.1',
        port: Number(process.env.MYSQL_PORT) || 3306,
        username: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || '',
        database: process.env.MYSQL_DATABASE || 'udon_travel',
        // 仅非生产环境自动同步表结构，生产环境请使用 migration
        synchronize: process.env.NODE_ENV !== 'production',
        // 默认关闭 SQL 日志，各环境按需覆盖
        logging: false,
        // 实体扫描路径（同时匹配 .ts 开发 和 .js 编译产物）
        entities: ['**/entity/*.ts', '**/entity/*.js'],
      },
    },
  },

  // ==================== Redis 缓存配置 ====================
  redis: {
    client: {
      port: Number(process.env.REDIS_PORT) || 6379,
      host: process.env.REDIS_HOST || '127.0.0.1',
      password: process.env.REDIS_PASSWORD || '',
      db: Number(process.env.REDIS_DB) || 0,
    },
  },

  // ==================== JWT 鉴权配置 ====================
  jwt: {
    secret: process.env.JWT_SECRET || 'udon-travel-default-secret',
    expiresIn: process.env.JWT_EXPIRES || '7d',
  },

} as MidwayConfig;
