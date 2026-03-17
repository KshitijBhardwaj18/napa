import { AccountConnectionType, AccountHealthStatus, AccountType } from '@repo/db';
import { RequestHint } from '@repo/shared-types/types';

import { CreateInvestmentPreTaxDto, UpdateInvestmentPreTaxDto } from '../dto/create-investment-pre-tax.dto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { HelperService } from './helper.service';
import { AccountsService } from './accounts.service';
import { FullAccount } from 'src/alerts/services/account-health.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { AuditLogCategory } from '@repo/db';
import { NotificationEvents } from 'src/notifications/notification.events';
import type { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';
import { enumToText } from 'src/common/utils/string';

@Injectable()
export class InvestmentPreTaxService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helperService: HelperService,
    private readonly accountsService: AccountsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async createInvestmentPreTaxAccount(
    investmentPreTaxAccount: CreateInvestmentPreTaxDto,
    ownerUserId: string,
    userId: string,
    location?: RequestHint
  ) {
    const investmentPreTaxAccountData = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.create({
        data: {
          userId: ownerUserId,
          connectionType: AccountConnectionType.MANUAL,
          type: AccountType.INVESTMENT_PRETAX,
          subtype: investmentPreTaxAccount.subtype,
          healthStatus: AccountHealthStatus.HEALTHY,
          completenessPercentage: 100,
          healthScore: 100,
          lastSyncAt: new Date(),
        },
      });
      delete investmentPreTaxAccount.subtype;
      const investmentPreTaxAccountData = await tx.investmentPreTaxAccount.create({
        data: {
          accountId: account.id,
          ...investmentPreTaxAccount,
          lastContributionDate: investmentPreTaxAccount.lastContributionDate
            ? new Date(investmentPreTaxAccount.lastContributionDate)
            : undefined,
          expectedRetirementDate: investmentPreTaxAccount.expectedRetirementDate
            ? new Date(investmentPreTaxAccount.expectedRetirementDate)
            : undefined,
          contributionDeadlines: investmentPreTaxAccount.contributionDeadlines
            ? new Date(investmentPreTaxAccount.contributionDeadlines)
            : undefined,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: investmentPreTaxAccountData,
        tx,
      });
      const auditPayload: AuditLogEvent = {
        activity: 'Investment pre tax account created',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };
      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);
      return investmentPreTaxAccountData;
    });
    const accountSubtypeLabel = enumToText(investmentPreTaxAccount.subtype, false);
    const accountTypeLabel = enumToText(AccountType.INVESTMENT_PRETAX, false);
    const payload: AccountUpdatePayload = {
      userId: ownerUserId,
      updateTitle: `${accountTypeLabel} account added`,
      updateDetails: `A new ${accountSubtypeLabel} ${accountTypeLabel} account was added. Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);
    await this.accountsService.evaluateAccountHealth({ ownerUserId, accountId: investmentPreTaxAccountData.accountId });
    return investmentPreTaxAccountData;
  }

  async updateInvestmentPreTaxAccount(
    investmentPreTaxAccount: UpdateInvestmentPreTaxDto,
    ownerUserId: string,
    accountId: string,
    userId: string,
    location?: RequestHint
  ) {
    const data = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.findUnique({
        where: { id: accountId, userId: ownerUserId },
        include: {
          investmentPreTaxAccount: true,
        },
      });
      if (!account) {
        throw new NotFoundException('Account not found to update');
      }
      if (account.type !== AccountType.INVESTMENT_PRETAX) {
        throw new BadRequestException('Account is not a investment pre tax account');
      }
      delete investmentPreTaxAccount.subtype;
      const investmentPreTaxAccountData = await tx.investmentPreTaxAccount.update({
        where: { accountId: account.id },
        data: {
          ...investmentPreTaxAccount,
          lastContributionDate: investmentPreTaxAccount.lastContributionDate
            ? new Date(investmentPreTaxAccount.lastContributionDate)
            : undefined,
          expectedRetirementDate: investmentPreTaxAccount.expectedRetirementDate
            ? new Date(investmentPreTaxAccount.expectedRetirementDate)
            : undefined,
          contributionDeadlines: investmentPreTaxAccount.contributionDeadlines
            ? new Date(investmentPreTaxAccount.contributionDeadlines)
            : undefined,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: investmentPreTaxAccountData,
        tx,
      });
      const updateAuditPayload: AuditLogEvent = {
        activity: 'Investment pre tax account updated',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };
      this.eventEmitter.emit(AuditEvents.LOG, updateAuditPayload);
      return { oldAccount: account, investmentPreTaxAccount: investmentPreTaxAccountData };
    });
    await this.accountsService.evaluateAccountHealth({
      ownerUserId,
      accountId: data.oldAccount.id,
      previousAccount: data.oldAccount as FullAccount,
    });
    return data.investmentPreTaxAccount;
  }
}
