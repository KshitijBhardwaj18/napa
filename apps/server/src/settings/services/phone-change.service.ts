import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CommonAuthService } from 'src/auth/services/common.service';
import { ProfileChangeTrackerService } from './profile-change-history.service';
import { AuditLogCategory, AuthenticationMethod } from '@repo/db';
import * as bcrypt from 'bcrypt';
import { RequestHint } from '@repo/shared-types/types';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvents } from 'src/notifications/notification.events';
import type { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';

@Injectable()
export class PhoneChangeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly commonAuthService: CommonAuthService,
    private readonly profileChangeTracker: ProfileChangeTrackerService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async verifyPassword(userId: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { userAuth: true },
    });

    if (!user || !user.userAuth || !user.userAuth.passwordHash) {
      throw new UnauthorizedException('User not found or password not set');
    }

    const isPasswordValid = await bcrypt.compare(password, user.userAuth.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    return { message: 'Password verified successfully' };
  }

  async validateNewPhone(userId: string, newPhone: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (user.phoneNumber === newPhone) {
      throw new BadRequestException('New phone number is same as current phone number');
    }

    const existingUser = await this.prisma.user.findFirst({
      where: { phoneNumber: newPhone, id: { not: userId } },
    });

    if (existingUser) {
      throw new BadRequestException('Phone number already in use');
    }

    await this.commonAuthService.generateOtp({
      phone: newPhone,
      method: AuthenticationMethod.TEXT,
    });

    return { message: 'Phone number is valid' };
  }

  async verifyAndUpdatePhone(
    userId: string,
    otp: string,
    newPhone: string,
    requestHints: RequestHint,
    ownerUserId?: string
  ) {
    await this.commonAuthService.verifyOtp({
      phone: newPhone,
      otp,
      method: AuthenticationMethod.TEXT,
    });

    const currentUser = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!currentUser) {
      throw new UnauthorizedException('User not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { phoneNumber: newPhone },
      });

      const oldData = { phoneNumber: currentUser.phoneNumber };
      const newData = { phoneNumber: newPhone };

      await this.profileChangeTracker.trackChanges({ userId, oldData, newData, requestHints, tx });
    });

    const auditPayload: AuditLogEvent = {
      activity: 'Changed phone number',
      category: AuditLogCategory.AUTH,
      actorUserId: userId,
      targetUserId: userId,
      location: requestHints,
      metadata: { ownerUserId },
    };

    this.eventEmitter.emit(AuditEvents.LOG, auditPayload);

    const payload: AccountUpdatePayload = {
      userId,
      updateTitle: 'Settings updated',
      updateDetails: 'Your phone number was updated. Please log into the portal to see the updates.',
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);

    return { message: 'Phone number changed successfully' };
  }
}
