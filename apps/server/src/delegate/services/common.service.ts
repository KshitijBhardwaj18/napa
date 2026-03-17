import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { DelegatePermissionLevel, DelegateStatus, Prisma, UserRole } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { RequestAuthContext } from 'src/auth/dto/request-user.dto';
import { randomUUID } from 'crypto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvents } from 'src/notifications/notification.events';
import { PermissionChangePayload } from 'src/notifications/helpers/notification-payloads';

type DelegateFull = Prisma.DelegateGetPayload<{
  include: { user: true; inviter: true };
}>;

@Injectable()
export class CommonDelegateService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async ensureNoDuplicateDelegate({
    email,
    phoneNumber,
    ownerUserId,
    notDelegateId,
  }: {
    email?: string;
    phoneNumber?: string;
    ownerUserId: string;
    notDelegateId?: string;
  }) {
    const isExistingDelegate = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { phoneNumber }],
        ...(notDelegateId && {
          OR: [
            {
              delegate: {
                is: null,
              },
            },
            {
              delegate: {
                NOT: {
                  id: notDelegateId,
                },
              },
            },
          ],
        }),
      },
      include: {
        delegate: true,
      },
    });

    if (isExistingDelegate) {
      if (isExistingDelegate?.delegate && isExistingDelegate?.delegate?.inviterId === ownerUserId) {
        if (isExistingDelegate?.delegate?.status === DelegateStatus.PENDING) {
          throw new BadRequestException('Delegate is already invited in your account');
        }
        if (isExistingDelegate?.delegate?.status === DelegateStatus.ACTIVE) {
          throw new BadRequestException('Delegate is already active in your account');
        }
      }
      if (isExistingDelegate?.email === email) {
        throw new BadRequestException('Email already in use');
      }
      if (isExistingDelegate?.phoneNumber === phoneNumber) {
        throw new BadRequestException('Phone number already in use');
      }
    }
    return isExistingDelegate;
  }

  sendAccessChangeEmail(delegate: DelegateFull, newAccessLevel: DelegatePermissionLevel) {
    if (delegate.permissionLevel === newAccessLevel) {
      return;
    }

    const ownerName = delegate.inviter?.firstName + ' ' + delegate.inviter?.lastName;

    if (!delegate.user?.id || !ownerName) {
      return;
    }

    const payload: PermissionChangePayload = {
      userId: delegate.user.id,
      delegate,
    };

    this.eventEmitter.emit(NotificationEvents.PERMISSION_CHANGE, payload);
  }

  async generateUniqueInviteCode(tx: any): Promise<string> {
    let inviteCode: string;
    let isUnique = false;

    while (!isUnique) {
      inviteCode = randomUUID();
      const existingDelegate = await tx.delegate.findUnique({
        where: { inviteCode },
      });
      isUnique = !existingDelegate;
    }

    return inviteCode!;
  }
}
