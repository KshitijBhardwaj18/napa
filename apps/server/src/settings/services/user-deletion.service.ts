import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthenticationMethod, UserDeletionStatus } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { ValidatePasswordDto, VerifyUserDeletionOTPDto } from '../dto/user-deletion.dto';
import * as bcrypt from 'bcrypt';
import { CommonAuthService } from 'src/auth/services/common.service';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { config } from 'src/common/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { AuditLogCategory } from '@repo/db';
import { RequestHint } from '@repo/shared-types/types';

@Injectable()
export class UserDeletionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly commonAuthService: CommonAuthService,
    private readonly jwtService: JwtService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async verifyPasswordAndSendOTP(userId: string, dto: ValidatePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { userAuth: true },
    });

    if (!user || !user.userAuth || !user.userAuth.passwordHash) {
      throw new BadRequestException('User authentication not found');
    }

    if (!user.email) {
      throw new BadRequestException('User email not found');
    }

    const isValid = await bcrypt.compare(dto.password, user.userAuth.passwordHash);

    if (!isValid) {
      throw new UnauthorizedException('Incorrect password');
    }

    let method = user?.userAuth?.twoFactorMethod;

    if (!method) {
      method = AuthenticationMethod.EMAIL;
    }

    // Password validated, send OTP immediately
    await this.commonAuthService.generateOtp({
      email: user.email,
      method,
    });

    const payload = {
      sub: user.id,
      email: user.email,
      id: user.id,
      method: method,
      action: 'account_deletion',
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    };
    const token = await this.jwtService.signAsync(payload, {
      secret: config.jwt.secret,
      expiresIn: '5m',
    } as JwtSignOptions);

    return { token };
  }

  async verifyDeletionOTP(userId: string, dto: VerifyUserDeletionOTPDto, location?: RequestHint) {
    const { otp, reason, token } = dto;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { userAuth: true },
    });

    if (!user?.email) {
      throw new BadRequestException('User email not found');
    }

    let method = user?.userAuth?.twoFactorMethod;

    if (!method) {
      method = AuthenticationMethod.EMAIL;
    }

    const jwtPayload = await this.jwtService.verifyAsync(token, {
      secret: config.jwt.secret,
    });

    if (!jwtPayload) {
      throw new UnauthorizedException('Invalid or expired deletion token');
    }

    await this.commonAuthService.verifyOtp({
      email: user.email,
      otp,
      method,
    });

    const requestedAt = new Date();
    const deleteAfter = new Date(requestedAt.getTime() + 15 * 24 * 60 * 60 * 1000);

    await this.prisma.userMetadata.update({
      where: { userId },
      data: {
        documentsAcceptedAt: null,
        acceptedPrivacyVersionId: null,
        acceptedTermsVersionId: null,
      },
    });

    await this.prisma.userDeletionRequest.upsert({
      where: { userId },
      create: {
        userId,
        reason,
        status: UserDeletionStatus.PENDING,
        deleteAfter,
        requestedAt,
      },
      update: {
        reason,
        status: UserDeletionStatus.PENDING,
        deleteAfter,
        requestedAt,
      },
    });

    const auditPayload: AuditLogEvent = {
      activity: 'Account deletion request created',
      category: AuditLogCategory.AUTH,
      actorUserId: userId,
      targetUserId: userId,
      metadata: { reason },
      location,
    };
    this.eventEmitter.emit(AuditEvents.LOG, auditPayload);
    return { message: 'OTP verified successfully and account deletion request created' };
  }
}
