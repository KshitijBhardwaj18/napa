import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentOwnerId = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest().auth.ownerUserId;
});
