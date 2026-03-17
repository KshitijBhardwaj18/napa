import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from 'src/prisma/prisma.service';
import { isPublicRoute } from 'src/common/helpers/is-public.helper';
import { RequestAdmin } from '../dto/request-admin.dto';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (isPublicRoute(this.reflector, context)) {
      return true;
    }

    const req = context.switchToHttp().getRequest();
    const adminPayload: RequestAdmin | undefined = req.user;
    if (!adminPayload?.id) {
      throw new ForbiddenException('Admin authentication required');
    }

    const admin = await this.prisma.adminUser.findUnique({
      where: { id: adminPayload.id },
    });

    if (!admin) {
      throw new UnauthorizedException('You are not authorized to access this resource');
    }

    return true;
  }
}
