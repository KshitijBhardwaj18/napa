import { CreateInsuranceDto, UpdateInsuranceDto } from '../dto/create-insurance.dto';
import { RequestHint } from '@repo/shared-types/types';

import { PrismaService } from 'src/prisma/prisma.service';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountConnectionType, AccountHealthStatus, AccountType, AuditLogCategory } from '@repo/db';
import { HelperService } from './helper.service';
import { AccountsService } from './accounts.service';
import { FullAccount } from 'src/alerts/services/account-health.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvents } from 'src/notifications/notification.events';
import type { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { enumToText } from 'src/common/utils/string';

@Injectable()
export class LifeInsuranceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helperService: HelperService,
    private readonly accountsService: AccountsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async createLifeInsuranceAccount(
    lifeInsuranceAccount: CreateInsuranceDto,
    ownerUserId: string,
    userId: string,
    location?: RequestHint
  ) {
    const lifeInsuranceAccountData = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.create({
        data: {
          userId: ownerUserId,
          connectionType: AccountConnectionType.MANUAL,
          type: AccountType.INSURANCE,
          subtype: lifeInsuranceAccount.subtype,
          healthStatus: AccountHealthStatus.HEALTHY,
          completenessPercentage: 100,
          healthScore: 100,
          lastSyncAt: new Date(),
        },
      });
      delete lifeInsuranceAccount.subtype;
      const lifeInsuranceAccountData = await tx.lifeInsuranceAccount.create({
        data: {
          accountId: account.id,
          ...lifeInsuranceAccount,
          policyStartDate: new Date(lifeInsuranceAccount.policyStartDate),
          lastPremiumPaymentDate: lifeInsuranceAccount.lastPremiumPaymentDate
            ? new Date(lifeInsuranceAccount.lastPremiumPaymentDate)
            : undefined,
          policyEndDate: lifeInsuranceAccount.policyEndDate ? new Date(lifeInsuranceAccount.policyEndDate) : undefined,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: lifeInsuranceAccountData,
        tx,
      });
      const auditPayload: AuditLogEvent = {
        activity: 'Life insurance account created',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };

      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);
      return lifeInsuranceAccountData;
    });
    const accountSubtypeLabel = enumToText(lifeInsuranceAccount.subtype, false);
    const accountTypeLabel = enumToText(AccountType.INSURANCE, false);
    const payload: AccountUpdatePayload = {
      userId: ownerUserId,
      updateTitle: `${accountTypeLabel} policy added`,
      updateDetails: `A new ${accountSubtypeLabel} ${accountTypeLabel} policy was added. Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);
    await this.accountsService.evaluateAccountHealth({ ownerUserId, accountId: lifeInsuranceAccountData.accountId });
    return lifeInsuranceAccountData;
  }

  async updateLifeInsuranceAccount(
    lifeInsuranceAccount: UpdateInsuranceDto,
    ownerUserId: string,
    accountId: string,
    userId: string,
    location?: RequestHint
  ) {
    const data = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.findUnique({
        where: { id: accountId, userId: ownerUserId },
        include: {
          lifeInsuranceAccount: true,
        },
      });
      if (!account) {
        throw new NotFoundException('Account not found to update');
      }
      if (account.type !== AccountType.INSURANCE) {
        throw new BadRequestException('Account is not a insurance account');
      }
      delete lifeInsuranceAccount.subtype;
      const lifeInsuranceAccountData = await tx.lifeInsuranceAccount.update({
        where: { accountId: account.id },
        data: {
          ...lifeInsuranceAccount,
          policyStartDate: lifeInsuranceAccount.policyStartDate
            ? new Date(lifeInsuranceAccount.policyStartDate)
            : undefined,
          lastPremiumPaymentDate: lifeInsuranceAccount.lastPremiumPaymentDate
            ? new Date(lifeInsuranceAccount.lastPremiumPaymentDate)
            : undefined,
          policyEndDate: lifeInsuranceAccount.policyEndDate ? new Date(lifeInsuranceAccount.policyEndDate) : undefined,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: lifeInsuranceAccountData,
        tx,
      });
      const updateAuditPayload: AuditLogEvent = {
        activity: 'Life insurance account updated',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };

      this.eventEmitter.emit(AuditEvents.LOG, updateAuditPayload);
      return { oldAccount: account, lifeInsuranceAccount: lifeInsuranceAccountData };
    });
    await this.accountsService.evaluateAccountHealth({
      ownerUserId,
      accountId: data.oldAccount.id,
      previousAccount: data.oldAccount as FullAccount,
    });
    return data.lifeInsuranceAccount;
  }
}
