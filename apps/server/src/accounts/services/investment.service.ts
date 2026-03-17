import { PrismaService } from 'src/prisma/prisma.service';
import { CreateInvestmentDto, UpdateInvestmentDto } from '../dto/create-investment.dto';
import { RequestHint } from '@repo/shared-types/types';

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountConnectionType, AccountHealthStatus, AccountType } from '@repo/db';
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
export class InvestmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helperService: HelperService,
    private readonly accountsService: AccountsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async createInvestmentAccount(
    investmentAccount: CreateInvestmentDto,
    ownerUserId: string,
    userId: string,
    location?: RequestHint
  ) {
    const investmentAccountData = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.create({
        data: {
          userId: ownerUserId,
          connectionType: AccountConnectionType.MANUAL,
          type: AccountType.INVESTMENT,
          subtype: investmentAccount.subtype,
          healthStatus: AccountHealthStatus.HEALTHY,
          completenessPercentage: 100,
          healthScore: 100,
          lastSyncAt: new Date(),
        },
      });
      delete investmentAccount.subtype;
      const investmentAccountData = await tx.investmentAccount.create({
        data: {
          accountId: account.id,
          ...investmentAccount,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: investmentAccountData,
        tx,
      });
      const auditPayload: AuditLogEvent = {
        activity: 'Investment account created',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };

      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);
      return investmentAccountData;
    });
    const accountSubtypeLabel = enumToText(investmentAccount.subtype, false);
    const accountTypeLabel = enumToText(AccountType.INVESTMENT, false);
    const payload: AccountUpdatePayload = {
      userId: ownerUserId,
      updateTitle: `${accountTypeLabel} account added`,
      updateDetails: `A new ${accountSubtypeLabel} ${accountTypeLabel} account was added. Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);
    await this.accountsService.evaluateAccountHealth({ ownerUserId, accountId: investmentAccountData.accountId });
    return investmentAccountData;
  }

  async updateInvestmentAccount(
    investmentAccount: UpdateInvestmentDto,
    ownerUserId: string,
    accountId: string,
    userId: string,
    location?: RequestHint
  ) {
    const data = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.findUnique({
        where: { id: accountId, userId: ownerUserId },
        include: {
          investmentAccount: true,
        },
      });
      if (!account) {
        throw new NotFoundException('Account not found to update');
      }
      if (account.type !== AccountType.INVESTMENT) {
        throw new BadRequestException('Account is not a investment account');
      }
      delete investmentAccount.subtype;
      const investmentAccountData = await tx.investmentAccount.update({
        where: { accountId: account.id },
        data: {
          ...investmentAccount,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: investmentAccountData,
        tx,
      });
      const updateAuditPayload: AuditLogEvent = {
        activity: 'Investment account updated',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };

      this.eventEmitter.emit(AuditEvents.LOG, updateAuditPayload);
      return { oldAccount: account, investmentAccount: investmentAccountData };
    });
    await this.accountsService.evaluateAccountHealth({
      ownerUserId,
      accountId: data.oldAccount.id,
      previousAccount: data.oldAccount as FullAccount,
    });
    return data.investmentAccount;
  }
}
