import { AuthContextType, RequestHint } from '@repo/shared-types/types';
import { LoginDto } from '../dto/auth.dto';
import { CommonAuthService } from './common.service';
import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { config } from 'src/common/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { AuthenticationMethod, DelegateStatus, UserDeletionStatus, UserRole } from '@repo/db';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { AuditLogCategory } from '@repo/db';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class LoginService {
  constructor(
    private readonly commonAuthService: CommonAuthService,
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  public async me(userId: string): Promise<AuthContextType> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId, userAuth: { isVerified: true } },
      include: {
        userAuth: true,
        delegate: true,
      },
    });
    if (!user || !user.userAuth || !user.userAuth.isVerified) {
      throw new UnauthorizedException('User not found');
    }

    const isDelegate = user.userAuth.role === UserRole.DELEGATE;
    const delegateEntry = isDelegate ? user.delegate : null;

    if (isDelegate && (!delegateEntry || delegateEntry.status !== DelegateStatus.ACTIVE)) {
      throw new ForbiddenException('Delegate not revoked or not active');
    }

    await this.commonAuthService.checkDeletionRequest(user.id, delegateEntry);

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      role: user.userAuth?.role as any,
      delegate:
        isDelegate && delegateEntry
          ? {
              inviterId: delegateEntry.inviterId,
              permissionLevel: delegateEntry.permissionLevel as any,
            }
          : null,
      twoFactorEnabled: user.userAuth?.twoFactorEnabled,
      twoFactorMethod: user.userAuth?.twoFactorMethod,
    };
  }

  public async login(loginDto: LoginDto, location?: RequestHint) {
    const { email, password } = loginDto;
    const user = await this.prisma.user.findUnique({
      where: { email, userAuth: { isVerified: true } },
      include: {
        userAuth: true,
        delegate: true,
      },
    });

    if (!user || !user.userAuth) {
      throw new BadRequestException('Email is not registered');
    }

    if (!user?.userAuth?.passwordHash) {
      throw new BadRequestException('Password is not set for this user');
    }

    const isPasswordValid = await bcrypt.compare(password, user.userAuth.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isDelegate = user.userAuth.role === UserRole.DELEGATE;
    const delegateEntry = isDelegate ? user.delegate : null;

    await this.commonAuthService.checkDeletionRequest(user.id, delegateEntry);

    const isTwoFactorEnabled = user.userAuth.twoFactorEnabled;
    if (!isTwoFactorEnabled) {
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

      const auditPayload: AuditLogEvent = {
        activity: 'Login',
        category: AuditLogCategory.AUTH,
        actorUserId: user.id,
        metadata: {
          role: user.userAuth.role,
          ...(isDelegate && delegateEntry ? { ownerUserId: delegateEntry.inviterId } : {}),
        },
        location,
      };

      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);

      return {
        token,
        need2fa: false,
        method: null,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumber,
        },
      };
    }

    if (user.userAuth.twoFactorMethod === AuthenticationMethod.EMAIL) {
      await this.commonAuthService.generateOtp({ email: user.email, method: AuthenticationMethod.EMAIL });
    } else {
      await this.commonAuthService.generateOtp({ phone: user.phoneNumber ?? '', method: AuthenticationMethod.TEXT });
    }

    return {
      need2fa: true,
      method: user.userAuth.twoFactorMethod,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
      },
    };
  }
}
