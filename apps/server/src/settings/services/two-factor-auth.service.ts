import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CommonAuthService } from '../../auth/services/common.service';
import { AuditLogCategory, AuthenticationMethod } from '@repo/db';
import { Verify2FAActivationDto } from '../dto/two-factor-auth.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { RequestHint } from '@repo/shared-types/types';
import { NotificationEvents } from 'src/notifications/notification.events';
import type { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';

@Injectable()
export class TwoFactorAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly commonAuthService: CommonAuthService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async get2FAStatus(userId: string) {
    const userAuth = await this.prisma.userAuth.findUnique({
      where: { userId },
      select: {
        twoFactorEnabled: true,
        twoFactorMethod: true,
        passwordStrength: true,
      },
    });

    if (!userAuth) {
      throw new BadRequestException('User authentication not found');
    }

    return {
      twoFactorEnabled: userAuth.twoFactorEnabled,
      twoFactorMethod: userAuth.twoFactorMethod,
      passwordStrength: userAuth.passwordStrength,
    };
  }

  async toggle2FA(userId: string, ownerUserId?: string, location?: RequestHint) {
    const userAuth = await this.prisma.userAuth.findUnique({
      where: { userId },
    });

    if (!userAuth) {
      throw new BadRequestException('User authentication not found');
    }

    const enabled = !userAuth.twoFactorEnabled;

    await this.prisma.userAuth.update({
      where: { userId },
      data: {
        twoFactorEnabled: enabled,
        ...(enabled === false && { twoFactorMethod: null }),
        twoFactorMethod: null,
      },
    });

    const auditPayload: AuditLogEvent = {
      activity: enabled ? 'Enabled Two-Factor Authentication' : 'Disabled Two-Factor Authentication',
      category: AuditLogCategory.AUTH,
      actorUserId: userId,
      targetUserId: userId,
      metadata: { ownerUserId },
      location,
    };

    this.eventEmitter.emit(AuditEvents.LOG, auditPayload);

    const payload: AccountUpdatePayload = {
      userId,
      updateTitle: 'Settings updated',
      updateDetails: `Two-factor authentication was ${enabled ? 'enabled' : 'disabled'}. Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);

    return {
      message: enabled ? '2FA enabled successfully' : '2FA disabled successfully',
    };
  }

  async sendActivationOTP(userId: string, method: AuthenticationMethod) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { userAuth: true },
    });

    if (!user || !user.userAuth) {
      throw new BadRequestException('User not found');
    }

    if (method === AuthenticationMethod.EMAIL && !user.email) {
      throw new BadRequestException('Email not found. Please update your profile.');
    }

    if (method === AuthenticationMethod.TEXT && !user.phoneNumber) {
      throw new BadRequestException('Phone number not found. Please update your profile.');
    }

    // Generate and send OTP
    await this.commonAuthService.generateOtp({
      email: method === AuthenticationMethod.EMAIL ? user.email : undefined,
      phone: method === AuthenticationMethod.TEXT ? (user.phoneNumber ?? '') : undefined,
      method,
    });

    return {
      message: 'OTP sent successfully',
    };
  }

  async verifyAndActivate2FAMethod(
    userId: string,
    verifyDto: Verify2FAActivationDto,
    ownerUserId?: string,
    location?: RequestHint
  ) {
    const { otp, method } = verifyDto;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { userAuth: true },
    });

    if (!user || !user.userAuth) {
      throw new BadRequestException('User not found');
    }

    // Verify OTP
    await this.commonAuthService.verifyOtp({
      email: method === AuthenticationMethod.EMAIL ? user.email : undefined,
      phone: method === AuthenticationMethod.TEXT ? (user.phoneNumber ?? '') : undefined,
      otp,
      method,
    });

    // Update 2FA method
    await this.prisma.userAuth.update({
      where: { userId },
      data: { twoFactorMethod: method, twoFactorEnabled: true },
    });

    const verifyAuditPayload: AuditLogEvent = {
      activity: 'Updated Two-Factor Authentication Method',
      category: AuditLogCategory.AUTH,
      actorUserId: userId,
      targetUserId: userId,
      metadata: { method, ownerUserId },
      location,
    };

    this.eventEmitter.emit(AuditEvents.LOG, verifyAuditPayload);

    const payload: AccountUpdatePayload = {
      userId,
      updateTitle: 'Settings updated',
      updateDetails:
        'Your two-factor authentication method was updated. Please log into the portal to see the updates.',
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);

    return {
      message: `${method === AuthenticationMethod.EMAIL ? 'Email' : 'Mobile text'} authentication activated successfully`,
    };
  }
}
