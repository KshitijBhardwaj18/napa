import { PrismaService } from 'src/prisma/prisma.service';
import { RequestHint } from '@repo/shared-types/types';

import { CreateDelegateDto, UpdateDelegateDto } from '../dto/create-delegate.dto';
import { MailService } from 'src/mail/mail.service';
import { CommonDelegateService } from './common.service';
import { DelegateStatus, UserRole, UserDeletionStatus, Prisma } from '@repo/db';
import { config } from 'src/common/config';
import { delegateAccessRevokeTemplate, delegateInvitationTemplate } from 'src/mail/templates';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { AuditLogCategory } from '@repo/db';
import { NotificationEvents } from 'src/notifications/notification.events';
import type { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';

@Injectable()
export class CrudService {
  MAX_DELEGATES = 5;
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
    private readonly commonDelegateService: CommonDelegateService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async createDelegate(delegate: CreateDelegateDto, ownerUserId: string, userId: string, location?: RequestHint) {
    const { firstName, lastName, email, phoneNumber, relationship, permissionLevel } = delegate;
    const inviter = await this.prisma.user.findUnique({
      where: { id: ownerUserId },
    });

    await this.commonDelegateService.ensureNoDuplicateDelegate({ email, phoneNumber, ownerUserId });

    const totalDelegates = await this.prisma.delegate.count({
      where: { inviterId: ownerUserId },
    });
    if (totalDelegates >= this.MAX_DELEGATES) {
      throw new BadRequestException('You have reached the maximum number of delegates');
    }

    const newDelegate = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          phoneNumber,
          firstName,
          lastName,
          userAuth: {
            create: {
              role: UserRole.DELEGATE,
            },
          },
        },
      });

      await tx.notificationPreferences.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
        },
      });

      return await tx.delegate.create({
        data: {
          permissionLevel,
          relationship,
          status: DelegateStatus.PENDING,
          expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days
          inviterId: ownerUserId,
          userId: user.id,
          invitedAt: new Date(),
        },
      });
    });

    const logoUrl = `${config.urls.api}/api/logo`;
    const acceptUrl = `${config.urls.frontend}/delegate/register?token=${newDelegate.inviteCode}`;
    const inviterName = inviter?.firstName + ' ' + inviter?.lastName;

    this.mailService.sendMail({
      to: email,
      subject: 'Delegate Invitation',
      html: delegateInvitationTemplate({ inviterName, acceptUrl, logoUrl }),
    });

    const inviteAuditPayload: AuditLogEvent = {
      activity: 'Invitation sent',
      category: AuditLogCategory.DELEGATE_ACCESS,
      actorUserId: userId,
      targetUserId: newDelegate.userId,
      metadata: {
        delegateName: `${firstName} ${lastName}`.trim(),
        accessLevel: permissionLevel,
        targetUserNameFallback: `${firstName} ${lastName}`.trim() || email,
      },
      location,
    };
    this.eventEmitter.emit(AuditEvents.LOG, inviteAuditPayload);

    const accountUpdatePayload: AccountUpdatePayload = {
      userId: ownerUserId,
      updateTitle: 'Delegate added',
      updateDetails: `A delegate was added (${`${firstName} ${lastName}`.trim() || email}). Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, accountUpdatePayload);

    return {
      message: 'Invitation sent successfully',
    };
  }

  async getAllDelegates(ownerUserId: string) {
    const where: Prisma.DelegateWhereInput = {
      inviterId: ownerUserId,
      OR: [
        { user: { userDeletionRequest: null } },
        { user: { userDeletionRequest: { status: { not: UserDeletionStatus.PENDING } } } },
      ],
    };

    const delegates = await this.prisma.delegate.findMany({
      where,
      include: {
        user: true,
      },
    });
    return delegates;
  }

  async revokeDelegate(delegateId: string, ownerUserId: string, userId: string, location?: RequestHint) {
    const delegate = await this.prisma.delegate.findUnique({
      where: { id: delegateId, inviterId: ownerUserId },
      include: {
        user: true,
        inviter: true,
      },
    });
    if (!delegate) {
      throw new NotFoundException('Delegate not found');
    }

    await this.prisma.user.delete({
      where: { id: delegate.userId },
    });

    if (delegate.user?.email && delegate.status === DelegateStatus.ACTIVE) {
      const logoUrl = `${config.urls.api}/api/logo`;
      const ownerName = delegate.inviter?.firstName + ' ' + delegate.inviter?.lastName;
      this.mailService.sendMail({
        to: delegate.user.email,
        subject: 'Access Revoked - Sentinel',
        html: delegateAccessRevokeTemplate({ ownerName, logoUrl }),
      });
    }
    const delegateName =
      delegate.user && (delegate.user.firstName || delegate.user.lastName)
        ? `${delegate.user.firstName || ''} ${delegate.user.lastName || ''}`.trim()
        : delegate.user?.email || 'Unknown User';

    const revokeAuditPayload: AuditLogEvent = {
      activity: delegate.status === DelegateStatus.PENDING ? 'Invitation canceled' : 'Delegate revoked',
      category: AuditLogCategory.DELEGATE_ACCESS,
      actorUserId: userId,
      metadata: {
        delegateId,
        targetUserNameFallback: delegateName,
      },
      location,
    };
    this.eventEmitter.emit(AuditEvents.LOG, revokeAuditPayload);

    const accountUpdatePayload: AccountUpdatePayload = {
      userId: ownerUserId,
      updateTitle: 'Delegate removed',
      updateDetails: `A delegate was removed (${delegateName}). Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, accountUpdatePayload);

    return {
      message: 'Delegate revoked successfully',
    };
  }

  async updateDelegate(
    delegateId: string,
    ownerUserId: string,
    updateDelegateDto: UpdateDelegateDto,
    userId: string,
    location?: RequestHint
  ) {
    const { email, phoneNumber, relationship, permissionLevel, firstName, lastName } = updateDelegateDto;
    await this.commonDelegateService.ensureNoDuplicateDelegate({
      email,
      phoneNumber,
      ownerUserId,
      notDelegateId: delegateId,
    });

    const delegate = await this.prisma.delegate.findUnique({
      where: { id: delegateId, inviterId: ownerUserId },
      include: {
        inviter: true,
        user: true,
      },
    });
    if (!delegate) {
      throw new NotFoundException('Delegate not found');
    }

    if (delegate.user.email !== email || delegate.user.phoneNumber !== phoneNumber) {
      const isExistingDelegate = await this.prisma.user.findFirst({
        where: {
          OR: [{ email }, { phoneNumber }],
          NOT: { id: delegate.userId },
        },
      });
      if (isExistingDelegate) {
        throw new BadRequestException('Email or phone number already in use');
      }
    }

    if (delegate.status === DelegateStatus.PENDING) {
      const updatedDelegate = await this.prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: delegate.userId },
          data: {
            firstName: firstName,
            lastName: lastName,
            email: email,
            phoneNumber: phoneNumber,
          },
        });
        return await tx.delegate.update({
          where: { id: delegateId, inviterId: ownerUserId },
          data: {
            permissionLevel: permissionLevel,
            relationship: relationship,
            status: DelegateStatus.PENDING,
            inviteCode: await this.commonDelegateService.generateUniqueInviteCode(tx),
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days
          },
        });
      });
      const logoUrl = `${config.urls.api}/api/logo`;
      const acceptUrl = `${config.urls.frontend}/delegate/register?token=${updatedDelegate.inviteCode}`;
      const inviterName = delegate.inviter?.firstName + ' ' + delegate.inviter?.lastName;

      this.mailService.sendMail({
        to: email || delegate.user.email,
        subject: 'Delegate Invitation',
        html: delegateInvitationTemplate({ inviterName, acceptUrl, logoUrl }),
      });
    } else {
      if (permissionLevel) {
        await this.prisma.delegate.update({
          where: { id: delegateId, inviterId: ownerUserId },
          data: {
            permissionLevel: permissionLevel,
          },
        });
        this.commonDelegateService.sendAccessChangeEmail(delegate, permissionLevel);
      }
    }
    const updateAuditPayload: AuditLogEvent = {
      activity: 'Delegate updated',
      category: AuditLogCategory.DELEGATE_ACCESS,
      actorUserId: userId,
      targetUserId: delegate.userId,
      metadata: { delegateId, accessLevel: permissionLevel },
      location,
    };
    this.eventEmitter.emit(AuditEvents.LOG, updateAuditPayload);

    const accountUpdatePayload: AccountUpdatePayload = {
      userId: ownerUserId,
      updateTitle: 'Delegate updated',
      updateDetails: `A delegate was updated (${delegate.user?.email ?? delegate.userId}). Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, accountUpdatePayload);

    return {
      message: 'Delegate updated successfully',
    };
  }
}
