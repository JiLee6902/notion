import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { requestContext } from '../context';

export const CurrentCustomerId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return (
      requestContext.getStore()?.userId ||
      request.user?.customerId ||
      request.user?.id
    );
  },
);
