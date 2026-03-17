import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateNotificationPreferencesDto } from '../dto/notification-preferences.dto';
import { AuditLogCategory, DelegatePermissionLevel, UserRole } from '@repo/db';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';
import { NotificationEvents } from 'src/notifications/notification.events';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { RequestHint } from '@repo/shared-types/types';

@Injectable()
export class NotificationPreferencesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async getPreferences(userId: string) {
    const preferences = await this.prisma.notificationPreferences.findUnique({
      where: { userId },
    });

    return preferences;
  }

  async updatePreferences(
    userId: string,
    data: UpdateNotificationPreferencesDto,
    role?: UserRole,
    permissionLevel?: DelegatePermissionLevel,
    ownerUserId?: string,
    location?: RequestHint
  ) {
    if (role === UserRole.DELEGATE && permissionLevel === DelegatePermissionLevel.LIMITED_VIEW) {
      if (
        data.accountUpdateNotifications !== undefined ||
        data.financialAlertNotifications !== undefined ||
        data.monthlyReportNotifications !== undefined
      ) {
        throw new ForbiddenException('You do not have permission to update these settings');
      }
    }

    if (role === UserRole.PRIMARY && data.permissionChangeNotifications !== undefined) {
      throw new ForbiddenException('Primary users cannot toggle permission change notifications');
    }

    let normalizedData: UpdateNotificationPreferencesDto = { ...data };

    if (data.emailNotifications === false) {
      normalizedData = {
        ...normalizedData,
        accountUpdateNotifications: false,
        monthlyReportNotifications: false,
      };
    }

    if (data.emailNotifications === false || data.textNotifications === false) {
      const existing = await this.prisma.notificationPreferences.findUnique({
        where: { userId },
      });

      const emailEnabled =
        data.emailNotifications !== undefined ? data.emailNotifications : (existing?.emailNotifications ?? false);
      const textEnabled =
        data.textNotifications !== undefined ? data.textNotifications : (existing?.textNotifications ?? false);

      if (!emailEnabled && !textEnabled) {
        normalizedData = {
          ...normalizedData,
          financialAlertNotifications: false,
        };
      }
    }

    const preferences = await this.prisma.notificationPreferences.upsert({
      where: { userId },
      update: normalizedData,
      create: {
        userId,
        ...normalizedData,
      },
    });

    const auditPayload: AuditLogEvent = {
      activity: 'Updated notification preferences',
      category: AuditLogCategory.ACCOUNT,
      actorUserId: userId,
      targetUserId: userId,
      metadata: { changedPreferences: { ...normalizedData }, ownerUserId },
      location,
    };

    this.eventEmitter.emit(AuditEvents.LOG, auditPayload);

    if (Object.keys(data).length > 0) {
      const changed = Object.keys(data).sort().join(', ');
      const payload: AccountUpdatePayload = {
        userId,
        updateTitle: 'Settings updated',
        updateDetails: `Your notification settings were updated (${changed}). Please log into the portal to see the updates.`,
      };
      this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);
    }

    return preferences;
  }
}
