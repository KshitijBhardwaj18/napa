import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { SmsService } from 'src/aws/services/sms.service';
import {
  accountUpdateTemplate,
  reportReadyTemplate,
  delegateAccessChangeTemplate,
  financialAlertsSummaryTemplate,
} from 'src/mail/templates';
import type {
  AccountUpdatePayload,
  ReportReadyPayload,
  PermissionChangePayload,
  AlertsSummaryPayload,
} from './helpers/notification-payloads';
import type { UserType } from '@repo/shared-types/types';
import type { NotificationPreferenceKey } from './helpers/notification.constants';
import { Prisma, RiskLevel } from '@repo/db';
import { config } from 'src/common/config';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
    private readonly smsService: SmsService
  ) {}

  async sendAccountUpdate(payload: AccountUpdatePayload): Promise<void> {
    const preferenceKey: NotificationPreferenceKey = 'accountUpdateNotifications';
    const users = await this.getTargetUsers(preferenceKey, [payload.userId]);
    if (users.length === 0) return;

    const subject = `Account Update: ${payload.updateTitle}`;
    const html = accountUpdateTemplate(payload);
    await this.dispatch({ users, subject, html });
  }

  async sendFinancialAlerts(payload: AlertsSummaryPayload): Promise<void> {
    const preferenceKey: NotificationPreferenceKey = 'financialAlertNotifications';
    const users = await this.getTargetUsers(preferenceKey, [payload.userId]);
    if (users.length === 0) return;

    const hasCriticalOrHigh =
      (payload.alerts[RiskLevel.CRITICAL]?.length ?? 0) > 0 || (payload.alerts[RiskLevel.HIGH]?.length ?? 0) > 0;
    const subject = 'Sentinel: Summary of new alerts';
    const html = financialAlertsSummaryTemplate(payload);
    const smsMessage = hasCriticalOrHigh
      ? `Sentinel: Summary of new critical/high alerts. Log into the portal for details.`
      : undefined;

    await this.dispatch({
      users,
      subject,
      html,
      smsMessage,
    });
  }

  async sendMonthlyReport(payload: ReportReadyPayload): Promise<void> {
    const preferenceKey: NotificationPreferenceKey = 'monthlyReportNotifications';
    const users = await this.getTargetUsers(preferenceKey, [payload.userId]);
    if (users.length === 0) return;

    const monthIndex = new Date(`${payload.reportMonth} 1, 2000`).getMonth();
    const fromDate = new Date(payload.reportYear, monthIndex, 1);
    const toDate = new Date(payload.reportYear, monthIndex + 1, 1);

    const latestReport = await this.prisma.financialReport.findFirst({
      where: {
        userId: payload.userId,
        reportDate: {
          gte: fromDate,
          lt: toDate,
        },
      },
      orderBy: { reportDate: 'desc' },
    });

    if (!latestReport?.s3Url) {
      this.logger.warn(
        `sendMonthlyReport: no financial report found for user ${payload.userId} in ${payload.reportMonth} ${payload.reportYear}`
      );
      return;
    }

    const reportUrl = latestReport.s3Url;

    const payloadWithUrl: ReportReadyPayload = {
      ...payload,
      reportUrl,
    };

    const subject = `Monthly Report Ready: ${payload.reportMonth} ${payload.reportYear}`;
    const html = reportReadyTemplate(payloadWithUrl);
    await this.dispatch({ users, subject, html });
  }

  async sendPermissionChange(payload: PermissionChangePayload): Promise<void> {
    const preferenceKey: NotificationPreferenceKey = 'permissionChangeNotifications';
    const users = await this.getTargetUsers(preferenceKey, [payload.userId]);
    if (users.length === 0) return;

    const subject = 'Delegate Access Level Changed';
    const html = delegateAccessChangeTemplate({
      ownerName: payload.delegate.inviter.firstName + ' ' + payload.delegate.inviter.lastName,
      logoUrl: `${config.urls.api}/api/logo`,
    });
    await this.dispatch({ users, subject, html });
  }

  private async getTargetUsers(preferenceKey: NotificationPreferenceKey, userIds: string[]) {
    if (userIds.length === 0) {
      this.logger.warn(`getTargetUsers: no userIds for ${preferenceKey}`);
      return [];
    }

    const where: Prisma.UserWhereInput = {
      id: { in: userIds },
      notificationPreferences: {
        is: {
          [preferenceKey]: true,
          OR: [{ emailNotifications: true }, { textNotifications: true }],
        },
      },
    };

    const users = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        phoneNumber: true,
        notificationPreferences: {
          select: {
            emailNotifications: true,
            textNotifications: true,
          },
        },
      },
      distinct: ['id'],
    });

    if (users.length === 0) {
      this.logger.warn(`No users matching preference ${preferenceKey}. Skipping.`);
    } else {
      this.logger.log(`Found ${users.length} target(s) for ${preferenceKey}.`);
    }

    return users;
  }

  private async dispatch(options: {
    users: Array<
      Pick<UserType, 'id' | 'email' | 'phoneNumber'> & {
        notificationPreferences?: {
          emailNotifications?: boolean;
          textNotifications?: boolean;
        } | null;
      }
    >;
    subject?: string;
    html?: string;
    smsMessage?: string;
  }): Promise<void> {
    const { users, subject, html, smsMessage } = options;

    const promises: Array<Promise<unknown>> = [];

    for (const user of users) {
      const emailOn = user.notificationPreferences?.emailNotifications ?? false;
      const textOn = user.notificationPreferences?.textNotifications ?? false;

      if (emailOn && user.email && html && subject) {
        promises.push(
          this.mailService.sendMail({ to: user.email, subject, html }).catch((err) => {
            this.logger.error(`Failed to send email to ${user.email} (User ${user.id}): ${err}`);
          })
        );
      }

      if (textOn && smsMessage && user.phoneNumber) {
        promises.push(
          this.smsService.sendSms(user.phoneNumber, smsMessage).catch((err) => {
            this.logger.error(`Failed to send SMS to ${user.phoneNumber} (User ${user.id}): ${err}`);
          })
        );
      }
    }

    await Promise.all(promises);
    this.logger.log(`Dispatched notification '${subject}' to ${users.length} users.`);
  }
}
