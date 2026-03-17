import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationService } from './notification.service';
import type {
  AlertsSummaryPayload,
  AccountUpdatePayload,
  ReportReadyPayload,
  PermissionChangePayload,
} from './helpers/notification-payloads';
import { NotificationEvents } from './notification.events';

@Injectable()
export class NotificationListener {
  private readonly logger = new Logger(NotificationListener.name);

  constructor(private readonly notificationService: NotificationService) {}

  @OnEvent(NotificationEvents.FINANCIAL_ALERTS)
  async handleFinancialAlerts(payload: AlertsSummaryPayload): Promise<void> {
    this.logger.log(`Handling financial.alerts event for User ${payload.userId}`);
    await this.notificationService.sendFinancialAlerts(payload);
  }

  @OnEvent(NotificationEvents.ACCOUNT_UPDATE)
  async handleAccountUpdate(payload: AccountUpdatePayload): Promise<void> {
    this.logger.log(`Handling account.update event for User ${payload.userId}`);
    await this.notificationService.sendAccountUpdate(payload);
  }

  @OnEvent(NotificationEvents.REPORT_READY)
  async handleReportReady(payload: ReportReadyPayload): Promise<void> {
    this.logger.log(`Handling report.ready event for User ${payload.userId}`);
    await this.notificationService.sendMonthlyReport(payload);
  }

  @OnEvent(NotificationEvents.PERMISSION_CHANGE)
  async handlePermissionChange(payload: PermissionChangePayload): Promise<void> {
    this.logger.log(`Handling delegate.permission_change event for User ${payload.userId}`);
    await this.notificationService.sendPermissionChange(payload);
  }
}
