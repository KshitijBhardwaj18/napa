import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { AccountConnectionType, AccountHealthStatus, Alert, AlertType, AuditLogCategory, RiskLevel } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { AccountHealthService, FullAccount } from 'src/alerts/services/account-health.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { RequestHint } from '@repo/shared-types/types';
import { PlaidService } from './plaid.service';
import { NotificationEvents } from 'src/notifications/notification.events';
import { AccountUpdatePayload, AlertsSummaryPayload } from 'src/notifications/helpers/notification-payloads';
import { enumToText } from 'src/common/utils/string';

@Injectable()
export class AccountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountHealthService: AccountHealthService,
    private readonly eventEmitter: EventEmitter2,
    @Inject(forwardRef(() => PlaidService))
    private readonly plaidService: PlaidService
  ) {}

  async getAccounts(ownerUserId: string) {
    const accounts = await this.prisma.account.findMany({
      where: { userId: ownerUserId },
      include: {
        plaidAccount: true,
        bankAccount: true,
        investmentAccount: true,
        investmentPreTaxAccount: true,
        liabilityAccount: true,
        lifeInsuranceAccount: true,
        realEstateAccount: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return accounts;
  }

  async deleteAccount(ownerUserId: string, accountId: string, userId: string, location?: RequestHint) {
    const account = await this.prisma.account.findUnique({
      where: { id: accountId, userId: ownerUserId },
      include: { plaidAccount: true },
    });
    if (!account) {
      throw new NotFoundException('Account not found to delete');
    }
    const isPlaidAccount = account.connectionType === AccountConnectionType.PLAID;

    let plaidItemAccessToken: string | null = null;

    await this.prisma.$transaction(async (tx) => {
      if (isPlaidAccount && account.plaidAccount?.plaidItemId) {
        const relatedPlaidAccounts = await tx.plaidAccount.findMany({
          where: { plaidItemId: account.plaidAccount.plaidItemId },
        });

        if (relatedPlaidAccounts.length === 1) {
          const plaidItem = await tx.plaidItem.findUnique({
            where: { id: account.plaidAccount.plaidItemId },
          });
          if (plaidItem) {
            plaidItemAccessToken = plaidItem.accessToken;
            await tx.plaidItem.delete({
              where: { id: plaidItem.id },
            });
          }
        }
      }
      await tx.account.delete({
        where: { id: accountId, userId: ownerUserId },
      });
    });

    if (plaidItemAccessToken) {
      await this.plaidService.removeItem(plaidItemAccessToken);
    }
    const auditPayload: AuditLogEvent = {
      activity: 'Account deleted',
      category: AuditLogCategory.ACCOUNT,
      actorUserId: userId,
      targetUserId: ownerUserId,
      location,
    };
    this.eventEmitter.emit(AuditEvents.LOG, auditPayload);

    const accountTypeLabel = enumToText(account.type, false);
    const accountSubtypeLabel = enumToText(account.subtype, false);
    const payload: AccountUpdatePayload = {
      userId: ownerUserId,
      updateTitle: `${accountTypeLabel} account was deleted`,
      updateDetails: `A ${accountSubtypeLabel} ${accountTypeLabel} account was deleted. Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);

    return {
      message: 'Account deleted successfully',
    };
  }

  async getAccountById(ownerUserId: string, accountId: string) {
    const account = await this.prisma.account.findUnique({
      where: { id: accountId, userId: ownerUserId },
      include: {
        plaidAccount: true,
        bankAccount: true,
        investmentAccount: true,
        investmentPreTaxAccount: true,
        liabilityAccount: true,
        lifeInsuranceAccount: true,
        realEstateAccount: true,
      },
    });
    if (!account) {
      throw new NotFoundException('Account not found');
    }
    return account;
  }

  async evaluateAllAccountsHealth(ownerUserId: string) {
    const accounts = await this.prisma.account.findMany({
      where: { userId: ownerUserId },
      include: {
        plaidAccount: true,
        bankAccount: true,
        investmentAccount: true,
        investmentPreTaxAccount: true,
        liabilityAccount: true,
        lifeInsuranceAccount: true,
        realEstateAccount: true,
      },
    });
    for (const account of accounts) {
      try {
        await this.evaluateAccountHealth({ ownerUserId, account });
      } catch (error) {
        console.error('Error evaluating account health', error);
      }
    }
    return {
      message: 'All accounts health evaluated successfully',
    };
  }

  async evaluateAccountHealth({
    ownerUserId,
    accountId,
    account,
    previousAccount,
  }: {
    ownerUserId: string;
    accountId?: string;
    account?: FullAccount;
    previousAccount?: FullAccount;
  }) {
    try {
      let fullAccount: FullAccount | undefined = account;

      if (!fullAccount && accountId) {
        fullAccount = (await this.getAccountById(ownerUserId, accountId)) as FullAccount;
      }

      if (!fullAccount) {
        console.error('Account not found');
        return;
      }

      const healthResults = await this.accountHealthService.assessAccountHealth(fullAccount, previousAccount);

      const actionableAlerts = healthResults.filter((hr) => hr.riskLevel !== RiskLevel.NONE);

      const accountLevelAlerts = actionableAlerts.filter((a) => !a.isAppLevel);

      const appLevelAlerts = actionableAlerts.filter((a) => a.isAppLevel);

      const [existingAccountAlerts, existingAppAlerts] = await Promise.all([
        this.prisma.alert.findMany({
          where: {
            userId: fullAccount.userId,
            accountId: fullAccount.id,
            alertType: AlertType.ACCOUNT,
          },
        }),
        this.prisma.alert.findMany({
          where: {
            userId: fullAccount.userId,
            alertType: AlertType.ACCOUNT,
            account: {
              is: null,
            },
          },
        }),
      ]);

      const makeKey = (obj: { riskLevel: RiskLevel; title?: string | null; description?: string | null }) =>
        `${obj.riskLevel}::${obj.title ?? ''}::${obj.description ?? ''}`;

      const newAccountMap = new Map(accountLevelAlerts.map((a) => [makeKey(a), a]));

      const existingAccountMap = new Map(existingAccountAlerts.map((a) => [makeKey(a as any), a]));

      const newAppMap = new Map(appLevelAlerts.map((a) => [makeKey(a), a]));

      const existingAppMap = new Map(existingAppAlerts.map((a) => [makeKey(a as any), a]));

      const financialAlertPayloads: AlertsSummaryPayload = {
        userId: fullAccount.userId,
        alerts: {
          [RiskLevel.MEDIUM]: [],
          [RiskLevel.HIGH]: [],
          [RiskLevel.CRITICAL]: [],
        },
      };

      await this.prisma.$transaction(async (tx) => {
        for (const [key, alert] of newAccountMap) {
          if (!existingAccountMap.has(key)) {
            await tx.alert.create({
              data: {
                userId: fullAccount.userId,
                accountId: fullAccount.id,
                riskLevel: alert.riskLevel,
                title: alert.title,
                description: alert.description,
                alertType: AlertType.ACCOUNT,
                isResolved: false,
              },
            });
            const title = alert.title ?? 'Account Alert';

            if (
              alert.riskLevel === RiskLevel.MEDIUM ||
              alert.riskLevel === RiskLevel.HIGH ||
              alert.riskLevel === RiskLevel.CRITICAL
            ) {
              financialAlertPayloads.alerts[alert.riskLevel]?.push(title);
            }
          }
        }

        for (const [key, alert] of existingAccountMap) {
          if (!newAccountMap.has(key)) {
            await tx.alert.delete({
              where: { id: alert.id },
            });
          }
        }

        for (const [key, alert] of newAppMap) {
          if (!existingAppMap.has(key)) {
            await tx.alert.create({
              data: {
                userId: fullAccount.userId,
                riskLevel: alert.riskLevel,
                title: alert.title,
                description: alert.description,
                alertType: AlertType.ACCOUNT,
                isResolved: false,
              },
            });

            const title = alert.title ?? 'Account Alert';

            if (
              alert.riskLevel === RiskLevel.MEDIUM ||
              alert.riskLevel === RiskLevel.HIGH ||
              alert.riskLevel === RiskLevel.CRITICAL
            ) {
              financialAlertPayloads.alerts[alert.riskLevel]?.push(title);
            }
          }
        }

        for (const [key, alert] of existingAppMap) {
          if (!newAppMap.has(key)) {
            await tx.alert.delete({
              where: { id: alert.id },
            });
          }
        }
      });

      if (Object.values(financialAlertPayloads.alerts).some((alerts) => alerts.length > 0)) {
        this.eventEmitter.emit(NotificationEvents.FINANCIAL_ALERTS, financialAlertPayloads);
      }

      await this.updateAccountHealthStatus(fullAccount.id);

      return {
        message: 'Account health evaluated successfully',
      };
    } catch (error) {
      console.error('Error evaluating account health', error);
      return;
    }
  }

  async updateAccountHealthStatus(accountId: string) {
    const alerts = await this.prisma.alert.findMany({
      where: { accountId: accountId },
    });

    const high = alerts.filter((a) => a.riskLevel === RiskLevel.HIGH && !a.isResolved).length;
    const medium = alerts.filter((a) => a.riskLevel === RiskLevel.MEDIUM && !a.isResolved).length;
    const low = alerts.filter((a) => a.riskLevel === RiskLevel.LOW && !a.isResolved).length;

    let healthStatus: AccountHealthStatus = AccountHealthStatus.HEALTHY;

    if (high >= 1 || medium >= 2) {
      healthStatus = AccountHealthStatus.UNHEALTHY;
    } else if ((medium >= 1 && medium <= 2) || low >= 2) {
      healthStatus = AccountHealthStatus.NEEDS_ATTENTION;
    }

    await this.prisma.account.update({
      where: { id: accountId },
      data: { healthStatus },
    });
  }
}
