import { PrismaService } from 'src/prisma/prisma.service';
import { RequestHint } from '@repo/shared-types/types';

import { CreateRealEstateDto, UpdateRealEstateDto } from '../dto/create-real-estate.dto';
import { AccountConnectionType, AccountHealthStatus, AccountType } from '@repo/db';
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
export class RealEstateService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helperService: HelperService,
    private readonly accountsService: AccountsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async createRealEstateAccount(
    realEstateAccount: CreateRealEstateDto,
    ownerUserId: string,
    userId: string,
    location?: RequestHint
  ) {
    const realEstateAccountData = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.create({
        data: {
          userId: ownerUserId,
          connectionType: AccountConnectionType.MANUAL,
          type: AccountType.REAL_ESTATE,
          subtype: realEstateAccount.subtype,
          healthStatus: AccountHealthStatus.HEALTHY,
          completenessPercentage: 100,
          healthScore: 100,
          lastSyncAt: new Date(),
        },
      });
      delete realEstateAccount.subtype;
      const realEstateAccountData = await tx.realEstateAccount.create({
        data: {
          accountId: account.id,
          ...realEstateAccount,
          purchaseDate: new Date(realEstateAccount.purchaseDate),
          lastAppraisalDate: realEstateAccount.lastAppraisalDate
            ? new Date(realEstateAccount.lastAppraisalDate)
            : undefined,
          leaseStartDate: realEstateAccount.leaseStartDate ? new Date(realEstateAccount.leaseStartDate) : undefined,
          leaseEndDate: realEstateAccount.leaseEndDate ? new Date(realEstateAccount.leaseEndDate) : undefined,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: realEstateAccountData,
        tx,
      });
      const auditPayload: AuditLogEvent = {
        activity: 'Real estate account created',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };
      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);
      return realEstateAccountData;
    });
    const accountSubtypeLabel = enumToText(realEstateAccount.subtype, false);
    const accountTypeLabel = enumToText(AccountType.REAL_ESTATE, false);
    const payload: AccountUpdatePayload = {
      userId: ownerUserId,
      updateTitle: `${accountTypeLabel} account added`,
      updateDetails: `A new ${accountSubtypeLabel} ${accountTypeLabel} account was added. Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);
    await this.accountsService.evaluateAccountHealth({ ownerUserId, accountId: realEstateAccountData.accountId });
    return realEstateAccountData;
  }

  async updateRealEstateAccount(
    realEstateAccount: UpdateRealEstateDto,
    ownerUserId: string,
    accountId: string,
    userId: string,
    location?: RequestHint
  ) {
    const data = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.findUnique({
        where: { id: accountId, userId: ownerUserId },
      });
      if (!account) {
        throw new NotFoundException('Account not found to update');
      }
      if (account.type !== AccountType.REAL_ESTATE) {
        throw new BadRequestException('Account is not a real estate account');
      }
      delete realEstateAccount.subtype;
      const realEstateAccountData = await tx.realEstateAccount.update({
        where: { accountId: account.id },
        data: {
          ...realEstateAccount,
          purchaseDate: realEstateAccount.purchaseDate ? new Date(realEstateAccount.purchaseDate) : undefined,
          lastAppraisalDate: realEstateAccount.lastAppraisalDate
            ? new Date(realEstateAccount.lastAppraisalDate)
            : undefined,
          leaseStartDate: realEstateAccount.leaseStartDate ? new Date(realEstateAccount.leaseStartDate) : undefined,
          leaseEndDate: realEstateAccount.leaseEndDate ? new Date(realEstateAccount.leaseEndDate) : undefined,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: realEstateAccountData,
        tx,
      });
      const updateAuditPayload: AuditLogEvent = {
        activity: 'Real estate account updated',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };
      this.eventEmitter.emit(AuditEvents.LOG, updateAuditPayload);
      return { oldAccount: account, realEstateAccount: realEstateAccountData };
    });
    await this.accountsService.evaluateAccountHealth({
      ownerUserId,
      accountId: data.oldAccount.id,
      previousAccount: data.oldAccount as FullAccount,
    });
    return data.realEstateAccount;
  }
}
