import { PrismaService } from 'src/prisma/prisma.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateProfileDto } from '../dto/register-delegate.dto';
import { CreateMFADto, CreatePasswordDto, VerifyMFADto } from 'src/auth/dto/auth.dto';
import * as bcrypt from 'bcrypt';
import { AuditLogCategory, AuthenticationMethod, DelegateStatus } from '@repo/db';
import { CommonAuthService } from 'src/auth/services/common.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserDocumentsService } from 'src/users/services/user-documents.service';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';

@Injectable()
export class InviteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly commonAuthService: CommonAuthService,
    private readonly eventEmitter: EventEmitter2,
    private readonly userDocumentsService: UserDocumentsService
  ) {}

  async isInviteCodeValid(token: string) {
    const delegate = await this.prisma.delegate.findUnique({
      where: { inviteCode: token, expiresAt: { gt: new Date() }, status: DelegateStatus.PENDING },
      include: {
        user: true,
      },
    });
    if (!delegate) {
      throw new BadRequestException('Invalid invite code');
    }
    return delegate;
  }

  async createProfile(createProfileDto: CreateProfileDto) {
    const delegate = await this.isInviteCodeValid(createProfileDto.token);

    const { firstName, lastName, email, phoneNumber } = createProfileDto;

    if (
      firstName !== delegate.user.firstName ||
      lastName !== delegate.user.lastName ||
      email !== delegate.user.email ||
      phoneNumber !== delegate.user.phoneNumber
    ) {
      throw new BadRequestException(
        'We couldn’t verify your information. Please double-check your details or contact the person who invited you to confirm your information'
      );
    }
    return { status: 'SUCCESS' };
  }

  async createPassword(createPasswordDto: CreatePasswordDto) {
    const delegate = await this.isInviteCodeValid(createPasswordDto.token);

    const { password, confirmPassword } = createPasswordDto;
    if (password !== confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    await this.prisma.user.update({
      where: { id: delegate.userId },
      data: {
        userAuth: {
          upsert: {
            where: { userId: delegate.userId },
            update: { passwordHash: await bcrypt.hash(password, 10) },
            create: { passwordHash: await bcrypt.hash(password, 10) },
          },
        },
      },
    });

    await this.userDocumentsService.acceptDocuments(delegate.userId);

    return { status: 'SUCCESS' };
  }

  async createMfa(createMfaDto: CreateMFADto) {
    const { token, method } = createMfaDto;
    const delegate = await this.isInviteCodeValid(token);

    const user = await this.prisma.user.findUnique({
      where: { id: delegate.userId },
      include: {
        userAuth: true,
      },
    });

    if (!user || !user.userAuth?.passwordHash) {
      throw new BadRequestException('Password not created');
    }

    if (method === AuthenticationMethod.TEXT) {
      await this.commonAuthService.generateOtp({ phone: user.phoneNumber ?? '', method: AuthenticationMethod.TEXT });
    } else {
      await this.prisma.$transaction(async (tx) => {
        await tx.userAuth.update({
          where: { id: user.userAuth?.id },
          data: {
            isVerified: true,
            twoFactorEnabled: true,
            twoFactorMethod: AuthenticationMethod.EMAIL,
          },
        });
        await tx.delegate.update({
          where: { userId: delegate.userId },
          data: {
            status: DelegateStatus.ACTIVE,
          },
        });
      });
      this.eventEmitter.emit('delegate.updated', { delegateId: delegate.id });
      const auditPayload: AuditLogEvent = {
        activity: 'Delegate registration completed',
        category: AuditLogCategory.DELEGATE_ACCESS,
        actorUserId: user.id,
        targetUserId: delegate.inviterId,
        metadata: { delegateId: delegate.id },
      };
      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);
    }

    return { message: 'MFA created successfully' };
  }

  async verifyMfa(verifyMfaDto: VerifyMFADto) {
    await this.commonAuthService.verifyMFA(verifyMfaDto);
    const user = await this.prisma.user.findUnique({
      where: { email: verifyMfaDto.email },
    });
    const delegate = await this.prisma.delegate.update({
      where: { userId: user?.id },
      data: {
        status: DelegateStatus.ACTIVE,
      },
    });
    this.eventEmitter.emit('delegate.updated', { delegateId: delegate.id });
    if (user?.id) {
      const auditPayload: AuditLogEvent = {
        activity: 'Delegate registration completed',
        category: AuditLogCategory.DELEGATE_ACCESS,
        actorUserId: user.id,
        targetUserId: delegate.inviterId,
        metadata: { delegateId: delegate.id },
      };
      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);
    }
    return { message: 'MFA verified successfully' };
  }
}
