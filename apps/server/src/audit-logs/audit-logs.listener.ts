import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AdminAuditLogEvent, AuditEvents, AuditLogEvent } from './audit-logs.events';
import { AuditLogsService } from './audit-logs.service';

@Injectable()
export class AuditLogsListener {
  constructor(private readonly auditService: AuditLogsService) {}

  @OnEvent(AuditEvents.LOG, { async: true })
  async handleAuditEvent(event: AuditLogEvent) {
    await this.auditService.writeLog(event);
  }

  @OnEvent(AuditEvents.ADMIN_LOG, { async: true })
  async handleAdminAuditEvent(event: AdminAuditLogEvent) {
    await this.auditService.writeAdminLog(event);
  }
}
