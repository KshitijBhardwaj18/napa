import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AdminUsersQueryDto } from '../dto/users-query.dto';
import { AdminUpdateUserDetailsDto, AdminUpdateSecurityDto, AdminUpdatePreferencesDto } from '../dto/update-user.dto';
import { UserDeletionStatus, UserRole, Prisma, AdminAuditLogCategory } from '@repo/db';
import { PaginatedResponseType } from '@repo/shared-types/types';
import { AdminAuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { AuditEvents } from 'src/audit-logs/audit-logs.events';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RequestAdmin } from 'src/auth/dto/request-admin.dto';
@Injectable()
export class AdminUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async findAllPrimaryUsers(query: AdminUsersQueryDto): Promise<PaginatedResponseType<unknown>> {
    const { search, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      userAuth: {
        role: UserRole.PRIMARY,
      },
    };

    if (search) {
      const terms = search.trim().split(/\s+/).filter(Boolean);

      where.AND = terms.map((term) => ({
        OR: [
          { firstName: { contains: term, mode: 'insensitive' } },
          { lastName: { contains: term, mode: 'insensitive' } },
          { email: { contains: term, mode: 'insensitive' } },
        ],
      }));
    }

    const [totalCount, data] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          userAuth: true,
          userDeletionRequest: true,
          _count: {
            select: { accounts: true, invitedDelegates: true },
          },
        },
      }),
    ]);

    return {
      data,
      totalCount,
      page,
      limit,
    };
  }

  async findPrimaryUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        userAuth: true,
        userDeletionRequest: true,
        userProfile: true,
        userMetadata: true,
        notificationPreferences: true,
        invitedDelegates: {
          include: {
            user: {
              include: { userAuth: true, userDeletionRequest: true },
            },
            inviter: true,
          },
        },
        delegate: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.userAuth?.role !== UserRole.PRIMARY) {
      throw new NotFoundException('User not found or is not a primary user');
    }

    return user;
  }

  async findDelegate(delegateId: string) {
    const delegate = await this.prisma.delegate.findUnique({
      where: { id: delegateId },
      include: {
        user: {
          include: {
            userAuth: true,
            userProfile: true,
            userMetadata: true,
            notificationPreferences: true,
            userDeletionRequest: true,
          },
        },
        inviter: {
          include: {
            userProfile: true,
          },
        },
      },
    });

    if (!delegate) {
      throw new NotFoundException('Delegate not found');
    }

    return delegate;
  }

  async updateUserDetails(userId: string, dto: AdminUpdateUserDetailsDto, admin: RequestAdmin) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.firstName !== undefined && { firstName: dto.firstName }),
        ...(dto.lastName !== undefined && { lastName: dto.lastName }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.phoneNumber !== undefined && { phoneNumber: dto.phoneNumber }),
      },
      include: {
        userAuth: true,
      },
    });
    const userName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || user.id;

    const isPrimary = user.userAuth?.role === UserRole.PRIMARY;
    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: `Updated ${isPrimary ? 'primary' : 'delegate'} user details`,
      category: isPrimary ? AdminAuditLogCategory.USER_MANAGEMENT : AdminAuditLogCategory.DELEGATE_MANAGEMENT,
      metadata: {
        targetUserId: userId,
        delegateId: isPrimary ? undefined : userId,
        targetUserEmail: user.email,
        targetUserName: userName,
        targetType: user.userAuth?.role,
      },
    };
    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);

    return { message: 'User details updated successfully' };
  }

  async updateUserSecurity(userId: string, dto: AdminUpdateSecurityDto, admin: RequestAdmin) {
    const userAuth = await this.prisma.userAuth.update({
      where: { userId },
      data: {
        ...(dto.twoFactorMethod !== undefined && {
          twoFactorMethod: dto.twoFactorMethod,
          twoFactorEnabled: dto.twoFactorMethod !== null,
        }),
      },
      include: {
        user: true,
      },
    });

    const isPrimary = userAuth?.role === UserRole.PRIMARY;

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: `Updated ${isPrimary ? 'primary' : 'delegate'} user security settings`,
      category: isPrimary ? AdminAuditLogCategory.USER_MANAGEMENT : AdminAuditLogCategory.DELEGATE_MANAGEMENT,
      metadata: {
        targetUserId: userId,
        delegateId: isPrimary ? undefined : userId,
        targetUserEmail: userAuth?.user?.email,
        targetType: userAuth?.role,
      },
    };
    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);

    return { message: 'Security updated successfully' };
  }

  async updateUserPreferences(userId: string, dto: AdminUpdatePreferencesDto, admin: RequestAdmin) {
    const preferences = await this.prisma.notificationPreferences.update({
      where: { userId },
      data: {
        ...(dto.emailNotifications !== undefined && { emailNotifications: dto.emailNotifications }),
        ...(dto.textNotifications !== undefined && { textNotifications: dto.textNotifications }),
        ...(dto.financialAlertNotifications !== undefined && {
          financialAlertNotifications: dto.financialAlertNotifications,
        }),
        ...(dto.monthlyReportNotifications !== undefined && {
          monthlyReportNotifications: dto.monthlyReportNotifications,
        }),
      },
      include: {
        user: {
          include: {
            userAuth: true,
          },
        },
      },
    });

    const isPrimary = preferences?.user?.userAuth?.role === UserRole.PRIMARY;
    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: `Updated ${isPrimary ? 'primary' : 'delegate'} user notification preferences`,
      category: isPrimary ? AdminAuditLogCategory.USER_MANAGEMENT : AdminAuditLogCategory.DELEGATE_MANAGEMENT,
      metadata: {
        delegateId: isPrimary ? undefined : userId,
        targetUserId: userId,
        targetUserEmail: preferences?.user?.email,
        targetType: preferences?.user?.userAuth?.role,
      },
    };
    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);
    return { message: 'Preferences updated successfully' };
  }

  async deleteUserAccount({ userId, reason }: { userId: string; reason?: string }, admin: RequestAdmin) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        email: true,
        userAuth: {
          select: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.prisma.userDeletionRequest.findUnique({
      where: { userId },
    });

    if (existing && existing.status === UserDeletionStatus.PENDING) {
      throw new BadRequestException('Account deletion is already scheduled');
    }

    const requestedAt = new Date();
    const deleteAfter = new Date(requestedAt.getTime() + 15 * 24 * 60 * 60 * 1000);

    await this.prisma.$transaction(async (tx) => {
      await tx.userMetadata.update({
        where: { userId },
        data: {
          documentsAcceptedAt: null,
          acceptedPrivacyVersionId: null,
          acceptedTermsVersionId: null,
        },
      });

      await tx.userDeletionRequest.upsert({
        where: { userId },
        create: {
          userId,
          status: UserDeletionStatus.PENDING,
          requestedAt,
          deleteAfter,
          reason: reason ?? null,
        },
        update: {
          status: UserDeletionStatus.PENDING,
          requestedAt,
          deleteAfter,
          reason: reason ?? null,
        },
      });
    });

    const isPrimary = user?.userAuth?.role === UserRole.PRIMARY;

    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: `Scheduled ${isPrimary ? 'primary' : 'delegate'} user account deletion`,
      category: isPrimary ? AdminAuditLogCategory.USER_MANAGEMENT : AdminAuditLogCategory.DELEGATE_MANAGEMENT,
      metadata: {
        targetUserId: userId,
        delegateId: isPrimary ? undefined : userId,
        targetUserEmail: user?.email,
        targetType: user?.userAuth?.role,
      },
    };
    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);
    return {
      message: 'Account scheduled for deletion',
    };
  }

  async restoreUserAccount({ userId }: { userId: string }, admin: RequestAdmin) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        email: true,
        userAuth: {
          select: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const deletionRequest = await this.prisma.userDeletionRequest.findUnique({
      where: { userId },
    });

    if (!deletionRequest || deletionRequest.status !== UserDeletionStatus.PENDING) {
      throw new NotFoundException('No pending account deletion request found for this user');
    }

    await this.prisma.userDeletionRequest.update({
      where: { userId },
      data: { status: UserDeletionStatus.ACTIVE },
    });

    const isPrimary = user?.userAuth?.role === UserRole.PRIMARY;
    const auditPayload: AdminAuditLogEvent = {
      adminId: admin.id,
      activity: `Restored ${isPrimary ? 'primary' : 'delegate'} user account deletion request`,
      category: isPrimary ? AdminAuditLogCategory.USER_MANAGEMENT : AdminAuditLogCategory.DELEGATE_MANAGEMENT,
      metadata: {
        targetUserId: userId,
        delegateId: isPrimary ? undefined : userId,
        targetUserEmail: user?.email,
        targetType: user?.userAuth?.role,
      },
    };
    this.eventEmitter.emit(AuditEvents.ADMIN_LOG, auditPayload);
    return {
      message: 'Account deletion request has been cancelled',
    };
  }

  async getAuditLogsForPrimaryUser(userId: string, query: AdminUsersQueryDto): Promise<PaginatedResponseType<unknown>> {
    const { page = 1, limit = 20, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.AuditLogWhereInput = {
      OR: [
        { actorUserId: userId },
        { targetUserId: userId },
        {
          metadata: {
            path: ['ownerUserId'],
            equals: userId,
          },
        },
      ],
    };

    if (search) {
      where.activity = {
        contains: search,
        mode: 'insensitive',
      };
    }

    const [totalCount, data] = await Promise.all([
      this.prisma.auditLog.count({ where }),
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          actorUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              userAuth: {
                select: {
                  role: true,
                },
              },
            },
          },
          targetUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
    ]);

    return {
      data,
      totalCount,
      page,
      limit,
    };
  }
}
