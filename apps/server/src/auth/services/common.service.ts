import { AuthenticationMethod, AuditLogCategory, Delegate, UserDeletionStatus, UserRole } from '@repo/db';
import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { VerifyMFADto } from '../dto/auth.dto';
import { RequestHint } from '@repo/shared-types/types';
import { generateRandomNumber } from 'src/common/utils/string';
import { config } from 'src/common/config';
import { MailService } from 'src/mail/mail.service';
import { SmsService } from 'src/aws/services/sms.service';
import { otpEmailTemplate } from 'src/mail/templates';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';

@Injectable()
export class CommonAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
    private readonly smsService: SmsService,
    private readonly jwtService: JwtService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async checkDeletionRequest(userId: string, delegateEntry: Delegate | null) {
    const deletionRequest = await this.prisma.userDeletionRequest.findUnique({
      where: { userId },
    });
    if (deletionRequest && deletionRequest.status === UserDeletionStatus.PENDING) {
      throw new ForbiddenException('Your account is scheduled for deletion. Please contact admin to restore it.');
    }

    if (delegateEntry) {
      const inviterDeletionRequest = await this.prisma.userDeletionRequest.findUnique({
        where: { userId: delegateEntry.inviterId },
      });
      if (inviterDeletionRequest && inviterDeletionRequest.status === UserDeletionStatus.PENDING) {
        throw new ForbiddenException('The account owner has scheduled their account for deletion. Access restricted.');
      }
    }
  }

  async generateOtp(data: { email?: string; phone?: string; method: AuthenticationMethod }) {
    const { email, phone, method } = data;
    let otp: string;

    if (method === AuthenticationMethod.TEXT) {
      otp = '123456';
    } else {
      if (config.environment !== 'development') {
        otp = generateRandomNumber(6);
      } else {
        otp = '123456';
      }
    }

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    // make all existing otps for this email and phone expired
    await this.prisma.$transaction(async (tx) => {
      await tx.otp.updateMany({
        where: { email, phone, expiresAt: { gt: new Date() } },
        data: { expiresAt: new Date() },
      });
      await tx.otp.create({
        data: { email, phone, otp, expiresAt, method },
      });
    });
    if (method === AuthenticationMethod.EMAIL && email && config.environment !== 'development') {
      await this.mailService.sendMail({
        to: email,
        subject: 'Sentinel - OTP Verification',
        html: otpEmailTemplate({ otp, validity: 30 }),
      });
    } else if (method === AuthenticationMethod.TEXT && phone && config.environment !== 'development') {
      await this.smsService.sendSms(
        phone,
        `Your Sentinel verification code is: ${otp}. This code expires in 10 minutes.`
      );
    }
  }

  async verifyOtp(data: { email?: string; phone?: string; otp: string; method: AuthenticationMethod }) {
    const { email, phone, otp, method } = data;
    const existingOtp = await this.prisma.otp.findFirst({
      where: { email, phone, otp, method, expiresAt: { gt: new Date() } },
    });
    if (!existingOtp) {
      throw new UnauthorizedException('Incorrect OTP. Please try again.');
    }
    if (existingOtp.expiresAt < new Date()) {
      throw new UnauthorizedException('OTP has expired');
    }
    return existingOtp;
  }

  async verifyMFA(verifyMFADto: VerifyMFADto, location?: RequestHint) {
    const { code, method, email } = verifyMFADto;

    const user = await this.prisma.user.findFirst({
      where: { email },
      include: {
        userAuth: true,
        delegate: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user?.phoneNumber) {
      throw new BadRequestException('User does not have a phone number');
    }

    if (method === AuthenticationMethod.TEXT) {
      await this.verifyOtp({ otp: code, method: AuthenticationMethod.TEXT, phone: user?.phoneNumber });
    } else {
      await this.verifyOtp({ otp: code, method: AuthenticationMethod.EMAIL, email });
    }

    await this.prisma.userAuth.update({
      where: { id: user.userAuth?.id },
      data: {
        twoFactorEnabled: true,
        twoFactorMethod: method,
        isVerified: true,
      },
    });

    const payload = {
      sub: user.id,
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
    };
    const token = await this.jwtService.signAsync(payload, {
      secret: config.jwt.secret,
      expiresIn: config.jwt.expiresIn,
    } as JwtSignOptions);

    const isDelegate = user.userAuth?.role === UserRole.DELEGATE;
    const delegateEntry = isDelegate ? user.delegate : null;

    const auditPayload: AuditLogEvent = {
      activity: 'Login',
      category: AuditLogCategory.AUTH,
      actorUserId: user.id,
      metadata: {
        role: user.userAuth?.role,
        ...(isDelegate && delegateEntry ? { ownerUserId: delegateEntry.inviterId } : {}),
      },
      location,
    };
    this.eventEmitter.emit(AuditEvents.LOG, auditPayload);

    return { message: 'MFA verified successfully', token };
  }
}
