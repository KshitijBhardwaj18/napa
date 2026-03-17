import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { DelegateStatus, UserRole, UserDeletionStatus } from '@repo/db';
import { isPublicRoute } from 'src/common/helpers/is-public.helper';
import { Reflector } from '@nestjs/core';

@Injectable()
export class AccountContextGuard implements CanActivate {
  constructor(
    private prisma: PrismaService,
    private reflector: Reflector
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();

    if (isPublicRoute(this.reflector, context)) {
      return true;
    }

    const actor = req.user;
    if (!actor) return false;

    const userAuth = await this.prisma.userAuth.findUnique({
      where: {
        userId: actor.id,
        isVerified: true,
      },
    });

    if (!userAuth) {
      throw new ForbiddenException('Invalid user');
    }

    // ✅ PRIMARY user
    if (userAuth.role === UserRole.PRIMARY) {
      const isPendingDeletion = await this.checkUserDeletion(actor.id);
      if (isPendingDeletion) {
        throw new ForbiddenException('Account is scheduled for deletion. Please contact admin to restore it.');
      }

      req.auth = {
        actor,
        ownerUserId: actor.id,
        role: UserRole.PRIMARY,
      };
      return true;
    }

    // ✅ DELEGATE user
    const delegate = await this.prisma.delegate.findFirst({
      where: {
        userId: actor.id,
        status: DelegateStatus.ACTIVE,
      },
    });

    if (!delegate) {
      throw new ForbiddenException('Delegate access revoked or expired');
    }

    const isPendingDeletion = await this.checkUserDeletion(delegate.inviterId);
    if (isPendingDeletion) {
      throw new ForbiddenException('The account owner has scheduled their account for deletion.');
    }

    req.auth = {
      actor,
      ownerUserId: delegate.inviterId,
      role: UserRole.DELEGATE,
      permissionLevel: delegate.permissionLevel,
    };

    return true;
  }

  private async checkUserDeletion(userId: string): Promise<boolean> {
    const deletionRequest = await this.prisma.userDeletionRequest.findUnique({
      where: { userId },
    });
    return deletionRequest?.status === UserDeletionStatus.PENDING;
  }
}
