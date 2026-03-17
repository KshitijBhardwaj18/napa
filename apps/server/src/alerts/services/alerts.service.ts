import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { RequestHint } from '@repo/shared-types/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { ResolveAlertDto } from '../dto/resolve-alert.dto';
import { Account, Alert, AlertType, RiskLevel, Prisma } from '@repo/db';
import { AccountsService } from 'src/accounts/services/accounts.service';
import { HelperService } from 'src/accounts/services';
import { FullAccount } from './account-health.service';
import { FilterAlertsDto } from '../dto/filter-alerts.dto';
import { GetAlertsDto } from '../dto/get-alerts.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { AuditLogCategory } from '@repo/db';

export type FullAlert = Alert & {
  account?: Account | null;
  transaction?: {
    account?: Account | null;
  } | null;
};

@Injectable()
export class AlertsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountsService: AccountsService,
    private readonly helperService: HelperService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  private buildAlertFilter(filterAlertsDto: FilterAlertsDto) {
    const { riskLevel, isResolved } = filterAlertsDto;
    const whereClause: Prisma.AlertWhereInput = {
      riskLevel: { not: RiskLevel.NONE },
    };

    if (riskLevel) {
      whereClause.riskLevel = riskLevel;
    }

    if (isResolved !== undefined) {
      whereClause.isResolved = isResolved;
    }

    return whereClause;
  }

  async getAlertsWithFullAccounts(alerts: FullAlert[]) {
    const baseAccounts = new Map<string, Account>();

    for (const alert of alerts) {
      if (alert.account) {
        baseAccounts.set(alert.account.id, alert.account);
      }

      if (alert.transaction?.account) {
        baseAccounts.set(alert.transaction.account.id, alert.transaction.account);
      }
    }

    const fullAccountMap = new Map<string, FullAccount>();

    for (const account of baseAccounts.values()) {
      const fullAccount = await this.helperService.fetchAndReturnFullAccountBasedOnType(account);

      fullAccountMap.set(account.id, fullAccount as FullAccount);
    }

    return alerts.map((alert) => ({
      ...alert,
      account: alert.account ? fullAccountMap.get(alert.account.id) : null,
      transaction: alert.transaction
        ? {
            ...alert.transaction,
            account: alert.transaction.account ? fullAccountMap.get(alert.transaction.account.id) : null,
          }
        : null,
    }));
  }

  async getAlertsMetrics(ownerUserId: string) {
    const [unresolvedMetrics, resolvedCount] = await Promise.all([
      this.prisma.alert.groupBy({
        by: ['riskLevel'],
        _count: true,
        where: {
          userId: ownerUserId,
          riskLevel: { not: RiskLevel.NONE },
          isResolved: false,
        },
      }),
      this.prisma.alert.count({
        where: {
          userId: ownerUserId,
          riskLevel: { not: RiskLevel.NONE },
          isResolved: true,
        },
      }),
    ]);

    return {
      metrics: Object.values(RiskLevel)
        .filter((level) => level !== RiskLevel.NONE)
        .map((riskLevel) => ({
          riskLevel,
          count: unresolvedMetrics.find((m) => m.riskLevel === riskLevel)?._count || 0,
        })),
      resolvedCount,
    };
  }

  async getAlerts(ownerUserId: string, getAlertsDto: GetAlertsDto) {
    const { page = 1, limit = 10, ...filters } = getAlertsDto;
    const whereClause = this.buildAlertFilter(filters);

    const [alerts, totalCount] = await Promise.all([
      this.prisma.alert.findMany({
        where: {
          userId: ownerUserId,
          ...whereClause,
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          account: true,
          transaction: {
            include: {
              account: true,
            },
          },
        },
      }),
      this.prisma.alert.count({
        where: {
          userId: ownerUserId,
          ...whereClause,
        },
      }),
    ]);

    const alertsWithFullAccounts = await this.getAlertsWithFullAccounts(alerts);

    return {
      data: alertsWithFullAccounts,
      totalCount,
      page,
      limit,
    };
  }

  async getTransactionAlertsByTransactionId(ownerUserId: string, transactionId: string) {
    const alerts = await this.prisma.alert.findMany({
      where: {
        userId: ownerUserId,
        alertType: AlertType.TRANSACTION,
        transactionId,
        riskLevel: { not: RiskLevel.NONE },
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        transaction: {
          include: {
            account: true,
          },
        },
      },
    });
    return this.getAlertsWithFullAccounts(alerts);
  }

  async getAccountAlerts(ownerUserId: string) {
    const alerts = await this.prisma.alert.findMany({
      where: { userId: ownerUserId, alertType: AlertType.ACCOUNT, riskLevel: { not: RiskLevel.NONE } },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        account: true,
      },
    });
    return this.getAlertsWithFullAccounts(alerts);
  }

  async getAccountAlertsByAccountId(ownerUserId: string, accountId: string) {
    const alerts = await this.prisma.alert.findMany({
      where: { userId: ownerUserId, alertType: AlertType.ACCOUNT, accountId, riskLevel: { not: RiskLevel.NONE } },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        account: true,
      },
    });
    return this.getAlertsWithFullAccounts(alerts);
  }

  async resolveAlert(
    ownerUserId: string,
    alertId: string,
    resolveAlertDto: ResolveAlertDto,
    userId: string,
    location?: RequestHint
  ) {
    const alert = await this.prisma.alert.findUnique({
      where: { id: alertId, userId: ownerUserId, alertType: resolveAlertDto.alertType },
    });
    if (!alert) {
      throw new NotFoundException('Alert not found');
    }
    if (alert.isResolved) {
      throw new BadRequestException('Alert is already resolved');
    }
    await this.prisma.alert.update({
      where: { id: alertId, userId: ownerUserId },
      data: {
        isResolved: true,
        resolvedAt: new Date(),
        resolutionNotes: {
          notes: resolveAlertDto.notes,
          resolvedAt: new Date(),
          isExpired: false,
        },
      },
    });
    if (alert.accountId) {
      await this.accountsService.updateAccountHealthStatus(alert.accountId);
    }
    const resolveAuditPayload: AuditLogEvent = {
      activity: 'Alert resolved',
      category: AuditLogCategory.ALERT,
      actorUserId: userId,
      targetUserId: ownerUserId,
      location,
    };
    this.eventEmitter.emit(AuditEvents.LOG, resolveAuditPayload);
    return { message: 'Alert resolved successfully' };
  }

  async reopenResolvedAlert(ownerUserId: string, alertId: string, userId: string, location?: RequestHint) {
    const alert = await this.prisma.alert.findUnique({
      where: { id: alertId, userId: ownerUserId },
    });
    if (!alert) {
      throw new NotFoundException('Alert not found');
    }
    if (!alert.isResolved) {
      throw new BadRequestException('Alert is not resolved, please resolve it first to reopen it');
    }

    await this.prisma.alert.update({
      where: { id: alertId, userId: ownerUserId },
      data: {
        isResolved: false,
        resolvedAt: null,
        resolutionNotes: null as any,
      },
    });

    if (alert.accountId) {
      await this.accountsService.updateAccountHealthStatus(alert.accountId);
    }

    const reopenAuditPayload: AuditLogEvent = {
      activity: 'Alert reopened',
      category: AuditLogCategory.ALERT,
      actorUserId: userId,
      targetUserId: ownerUserId,
      location,
    };
    this.eventEmitter.emit(AuditEvents.LOG, reopenAuditPayload);
    return { message: 'Alert reopened successfully' };
  }
}
