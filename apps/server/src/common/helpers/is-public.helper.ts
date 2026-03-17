import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export function isPublicRoute(reflector: Reflector, context: ExecutionContext): boolean {
  return reflector.getAllAndOverride<boolean>('isPublic', [context.getHandler(), context.getClass()]);
}
