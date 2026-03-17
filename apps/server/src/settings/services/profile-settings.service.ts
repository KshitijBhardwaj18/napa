import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserProfileDto } from '../dto/update-user.dto';
import { ProfileChangeTrackerService } from './profile-change-history.service';
import { RequestHint, PaginatedResponseType } from '@repo/shared-types/types';
import { AuditLogCategory, DelegatePermissionLevel, Prisma } from '@repo/db';
import { AuditLogsQueryDto } from '../dto/audit-logs-query.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { NotificationEvents } from 'src/notifications/notification.events';
import type { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';

@Injectable()
export class ProfileSettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly changeTracker: ProfileChangeTrackerService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  private isProfileDataChanged(data: UpdateUserProfileDto): boolean {
    return (
      data.dateOfBirth !== undefined ||
      data.street !== undefined ||
      data.city !== undefined ||
      data.state !== undefined ||
      data.zipCode !== undefined ||
      data.financialAdvisorName !== undefined ||
      data.financialAdvisorPhone !== undefined ||
      data.financialAdvisorEmail !== undefined ||
      data.powerOfAttorneyName !== undefined ||
      data.powerOfAttorneyPhone !== undefined ||
      data.powerOfAttorneyEmail !== undefined
    );
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userProfile: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(userId: string, data: UpdateUserProfileDto, requestHints: RequestHint, ownerUserId?: string) {
    const {
      dateOfBirth,
      street,
      city,
      state,
      zipCode,
      financialAdvisorName,
      financialAdvisorPhone,
      financialAdvisorEmail,
      powerOfAttorneyName,
      powerOfAttorneyPhone,
      powerOfAttorneyEmail,
      ...userFields
    } = data;

    await this.prisma.$transaction(async (tx) => {
      // Get old profile before update
      const oldUser = await tx.user.findUnique({
        where: { id: userId },
        include: { userProfile: true },
      });

      if (!oldUser) {
        throw new NotFoundException('User not found');
      }

      await tx.user.update({
        where: { id: userId },
        data: {
          ...userFields,
        },
      });

      if (this.isProfileDataChanged(data)) {
        await tx.userProfile.upsert({
          where: { userId },
          update: {
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
            street,
            city,
            state,
            zipCode,
            financialAdvisorName,
            financialAdvisorPhone,
            financialAdvisorEmail,
            powerOfAttorneyName,
            powerOfAttorneyPhone,
            powerOfAttorneyEmail,
          },
          create: {
            userId,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
            street,
            city,
            state,
            zipCode,
            financialAdvisorName,
            financialAdvisorPhone,
            financialAdvisorEmail,
            powerOfAttorneyName,
            powerOfAttorneyPhone,
            powerOfAttorneyEmail,
          },
        });
      }

      await this.changeTracker.trackChanges({ userId, oldData: oldUser, newData: data, requestHints, tx });
    });

    if (this.isProfileDataChanged(data)) {
      const auditPayload: AuditLogEvent = {
        activity: 'Updated user profile',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: userId,
        location: requestHints,
        metadata: { changedFields: Object.keys(data), ownerUserId },
      };
      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);

      const payload: AccountUpdatePayload = {
        userId,
        updateTitle: 'Settings updated',
        updateDetails: `Your settings were updated (${Object.keys(data).sort().join(', ')}). Please log into the portal to see the updates.`,
      };
      this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);
    }

    return { message: 'Profile updated successfully' };
  }

  async getDelegateProfile(delegateUserId: string) {
    const delegate = await this.prisma.delegate.findUnique({
      where: { userId: delegateUserId },
      include: {
        user: true,
        inviter: {
          include: {
            userProfile: true,
          },
        },
      },
    });

    if (!delegate) {
      throw new NotFoundException('Delegate record not found');
    }

    // For LIMITED_VIEW, strip financial advisor and POA info
    if (delegate.permissionLevel === DelegatePermissionLevel.LIMITED_VIEW && delegate.inviter.userProfile) {
      delegate.inviter.userProfile = {
        ...delegate.inviter.userProfile,
        financialAdvisorName: null,
        financialAdvisorPhone: null,
        financialAdvisorEmail: null,
        powerOfAttorneyName: null,
        powerOfAttorneyPhone: null,
        powerOfAttorneyEmail: null,
      };
    }

    return delegate;
  }

  async getAuditLogs(userId: string, query: AuditLogsQueryDto): Promise<PaginatedResponseType<unknown>> {
    const { page = 1, limit = 10, search, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    const baseCondition: Prisma.AuditLogWhereInput = {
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

    const andConditions: Prisma.AuditLogWhereInput[] = [];

    if (search) {
      const searchTerms = search.trim().split(/\s+/);

      const searchFilter: Prisma.AuditLogWhereInput = {
        OR: [
          {
            actorUser: {
              AND: searchTerms.map((term) => ({
                OR: [
                  { firstName: { contains: term, mode: 'insensitive' } },
                  { lastName: { contains: term, mode: 'insensitive' } },
                  { email: { contains: term, mode: 'insensitive' } },
                ],
              })),
            },
          },
          {
            targetUser: {
              AND: searchTerms.map((term) => ({
                OR: [
                  { firstName: { contains: term, mode: 'insensitive' } },
                  { lastName: { contains: term, mode: 'insensitive' } },
                  { email: { contains: term, mode: 'insensitive' } },
                ],
              })),
            },
          },
        ],
      };
      andConditions.push(searchFilter);
    }

    if (startDate) {
      andConditions.push({ createdAt: { gte: new Date(startDate) } });
    }

    if (endDate) {
      andConditions.push({ createdAt: { lte: new Date(endDate) } });
    }

    const where: Prisma.AuditLogWhereInput = {
      ...baseCondition,
      ...(andConditions.length > 0 ? { AND: andConditions } : {}),
    };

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
