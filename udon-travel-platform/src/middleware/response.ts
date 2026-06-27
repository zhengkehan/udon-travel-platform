import { Middleware, IMiddleware } from '@midwayjs/core';
import { NextFunction, Context } from '@midwayjs/koa';

@Middleware()
export class ResponseMiddleware implements IMiddleware<Context, NextFunction> {
  resolve() {
    return async (ctx: Context, next: NextFunction) => {
      await next();

      // 仅包装成功的 JSON 响应：非流、body 是纯对象、且未被包装过
      if (
        ctx.body !== undefined &&
        ctx.body !== null &&
        typeof ctx.body === 'object' &&
        !Buffer.isBuffer(ctx.body) &&
        !(ctx.body instanceof ReadableStream) &&
        !(ctx.body as any).code
      ) {
        ctx.body = {
          code: 200,
          data: ctx.body,
          message: 'success',
        };
      }
    };
  }

  static getName(): string {
    return 'response';
  }
}
