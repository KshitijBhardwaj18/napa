import { AccountConnectionType, AccountHealthStatus, AccountType } from '@repo/db';
import { RequestHint } from '@repo/shared-types/types';

import { PrismaService } from 'src/prisma/prisma.service';
import { CreateLiabilityDto, UpdateLiabilityDto } from '../dto/create-liability.dto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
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
export class LiabilityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helperService: HelperService,
    private readonly accountsService: AccountsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async createLiabilityAccount(
    liabilityAccount: CreateLiabilityDto,
    ownerUserId: string,
    userId: string,
    location?: RequestHint
  ) {
    const liabilityAccountData = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.create({
        data: {
          userId: ownerUserId,
          connectionType: AccountConnectionType.MANUAL,
          type: AccountType.LIABILITY,
          subtype: liabilityAccount.subtype,
          healthStatus: AccountHealthStatus.HEALTHY,
          completenessPercentage: 100,
          healthScore: 100,
          lastSyncAt: new Date(),
        },
      });
      delete liabilityAccount.subtype;
      const liabilityAccountData = await tx.liabilityAccount.create({
        data: {
          accountId: account.id,
          ...liabilityAccount,
          expirationDate: liabilityAccount.expirationDate ? new Date(liabilityAccount.expirationDate) : undefined,
          nextPaymentDueDate: liabilityAccount.nextPaymentDueDate
            ? new Date(liabilityAccount.nextPaymentDueDate)
            : undefined,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: liabilityAccountData,
        tx,
      });
      const auditPayload: AuditLogEvent = {
        activity: 'Liability account created',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };

      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);
      return liabilityAccountData;
    });
    const accountSubtypeLabel = enumToText(liabilityAccount.subtype, false);
    const accountTypeLabel = enumToText(AccountType.LIABILITY, false);
    const payload: AccountUpdatePayload = {
      userId: ownerUserId,
      updateTitle: `${accountTypeLabel} account added`,
      updateDetails: `A new ${accountSubtypeLabel} ${accountTypeLabel} account was added. Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);
    await this.accountsService.evaluateAccountHealth({ ownerUserId, accountId: liabilityAccountData.accountId });
    return liabilityAccountData;
  }

  async updateLiabilityAccount(
    liabilityAccount: UpdateLiabilityDto,
    ownerUserId: string,
    accountId: string,
    userId: string,
    location?: RequestHint
  ) {
    const data = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.findUnique({
        where: { id: accountId, userId: ownerUserId },
        include: {
          liabilityAccount: true,
        },
      });
      if (!account) {
        throw new NotFoundException('Account not found to update');
      }
      if (account.type !== AccountType.LIABILITY) {
        throw new BadRequestException('Account is not a liability account');
      }
      delete liabilityAccount.subtype;
      const liabilityAccountData = await tx.liabilityAccount.update({
        where: { accountId: account.id },
        data: {
          ...liabilityAccount,
          expirationDate: liabilityAccount.expirationDate ? new Date(liabilityAccount.expirationDate) : undefined,
          nextPaymentDueDate: liabilityAccount.nextPaymentDueDate
            ? new Date(liabilityAccount.nextPaymentDueDate)
            : undefined,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: liabilityAccountData,
        tx,
      });
      const updateAuditPayload: AuditLogEvent = {
        activity: 'Liability account updated',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };

      this.eventEmitter.emit(AuditEvents.LOG, updateAuditPayload);
      return { oldAccount: account, liabilityAccount: liabilityAccountData };
    });

    await this.accountsService.evaluateAccountHealth({
      ownerUserId,
      accountId: data.oldAccount.id,
      previousAccount: data.oldAccount as FullAccount,
    });
    return data.liabilityAccount;
  }
}
