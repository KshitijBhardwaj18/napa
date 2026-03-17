import { Injectable, Logger } from '@nestjs/common';
import { AdminAuditLogEvent, AuditLogEvent } from './audit-logs.events';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from '@repo/db';

@Injectable()
export class AuditLogsService {
  private readonly logger = new Logger(AuditLogsService.name);
  constructor(private readonly prisma: PrismaService) {}

  async writeLog(event: AuditLogEvent) {
    try {
      const locationStr = event.location
        ? `${event.location.city || ''}, ${event.location.state || ''}, ${event.location.country || ''}`
        : undefined;
      await this.prisma.auditLog.create({
        data: {
          activity: event.activity,
          category: event.category,
          actorUserId: event.actorUserId,
          targetUserId: event.targetUserId,
          location: locationStr,
          metadata: event.metadata as Prisma.InputJsonValue | undefined,
        },
      });
    } catch (error) {
      this.logger.error('Failed to persist audit log', error instanceof Error ? error.stack : JSON.stringify(error));
    }
  }

  async writeAdminLog(event: AdminAuditLogEvent) {
    try {
      await this.prisma.adminAuditLog.create({
        data: {
          adminId: event.adminId,
          activity: event.activity,
          category: event.category,
          metadata: event.metadata as Prisma.InputJsonValue | undefined,
        },
      });
    } catch (error) {
      this.logger.error(
        'Failed to persist admin audit log',
        error instanceof Error ? error.stack : JSON.stringify(error)
      );
    }
  }
}
