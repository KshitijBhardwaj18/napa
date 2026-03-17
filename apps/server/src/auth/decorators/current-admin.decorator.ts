import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestAdmin } from '../dto/request-admin.dto';

export const CurrentAdmin = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  return request.user as RequestAdmin;
});
