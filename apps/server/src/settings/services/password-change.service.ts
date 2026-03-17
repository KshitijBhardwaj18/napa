import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { CommonAuthService } from '../../auth/services/common.service';
import { AuditLogCategory, AuthenticationMethod } from '@repo/db';
import * as bcrypt from 'bcrypt';
import { calculatePasswordStrength } from 'src/common/helpers/password.helper';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { config } from 'src/common/config';
import { ResetPasswordAfterOTPDto } from '../dto/password-reset.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { RequestHint } from '@repo/shared-types/types';
import { NotificationEvents } from 'src/notifications/notification.events';
import type { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';

@Injectable()
export class PasswordChangeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly commonAuthService: CommonAuthService,
    private readonly jwtService: JwtService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async changePassword(userId: string, dto: ChangePasswordDto, ownerUserId?: string, location?: RequestHint) {
    const { currentPassword, newPassword, confirmPassword } = dto;

    if (newPassword !== confirmPassword) {
      throw new BadRequestException('New password and confirmation do not match');
    }

    if (currentPassword === newPassword) {
      throw new BadRequestException('New password must be different from current password');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { userAuth: true },
    });

    if (!user || !user.userAuth || !user.userAuth.passwordHash) {
      throw new BadRequestException('User authentication not found');
    }

    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.userAuth.passwordHash);

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const passwordStrength = calculatePasswordStrength(newPassword);

    await this.prisma.userAuth.update({
      where: { userId },
      data: { passwordHash: hashedPassword, passwordStrength },
    });

    const auditPayload: AuditLogEvent = {
      activity: 'Changed password',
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
      updateDetails: 'Your password was changed. Please log into the portal to see the updates.',
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);

    return { message: 'Password updated successfully' };
  }

  async sendPasswordResetOTP(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { userAuth: true },
    });

    if (!user || !user.userAuth) {
      throw new BadRequestException('User not found');
    }

    if (!user.email) {
      throw new BadRequestException('User email not found');
    }

    await this.commonAuthService.generateOtp({
      email: user.email,
      method: AuthenticationMethod.EMAIL,
    });

    return { message: 'OTP sent to your email successfully' };
  }

  async verifyPasswordResetOTP(userId: string, otp: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { userAuth: true },
    });

    if (!user || !user.userAuth) {
      throw new BadRequestException('User not found');
    }

    if (!user.email) {
      throw new BadRequestException('User email not found');
    }

    const verifiedOtp = await this.commonAuthService.verifyOtp({
      email: user.email,
      otp,
      method: AuthenticationMethod.EMAIL,
    });

    const payload = {
      sub: verifiedOtp.id,
      email: verifiedOtp.email,
      id: verifiedOtp.id,
      method: verifiedOtp.method,
      expiresAt: verifiedOtp.expiresAt,
    };
    const token = await this.jwtService.signAsync(payload, {
      secret: config.jwt.secret,
      expiresIn: config.jwt.expiresIn,
    } as JwtSignOptions);

    return { message: 'OTP verified successfully', token };
  }

  async resetPasswordAfterOTP(
    userId: string,
    resetPasswordDto: ResetPasswordAfterOTPDto,
    ownerUserId?: string,
    location?: RequestHint
  ) {
    const { password, confirmPassword, token } = resetPasswordDto;

    const jwtPayload = await this.jwtService.verifyAsync(token, {
      secret: config.jwt.secret,
    });

    if (!jwtPayload) {
      throw new UnauthorizedException('Invalid token');
    }

    if (password !== confirmPassword) {
      throw new BadRequestException('New password and confirmation do not match');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { userAuth: true },
    });

    if (!user || !user.userAuth) {
      throw new BadRequestException('User not found');
    }

    if (!user.userAuth.passwordHash) {
      throw new BadRequestException('User password not set');
    }

    const isSamePassword = await bcrypt.compare(password, user.userAuth.passwordHash);
    if (isSamePassword) {
      throw new BadRequestException('New password cannot be the same as the current password');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const passwordStrength = calculatePasswordStrength(password);

    await this.prisma.userAuth.update({
      where: { userId },
      data: { passwordHash: hashedPassword, passwordStrength },
    });

    const auditPayload: AuditLogEvent = {
      activity: 'Reset password via OTP',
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
      updateDetails: 'Your password was reset. Please log into the portal to see the updates.',
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);

    return { message: 'Password reset successfully' };
  }
}
