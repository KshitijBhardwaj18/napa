import { PrismaService } from 'src/prisma/prisma.service';
import { RequestHint } from '@repo/shared-types/types';

import { CreateBankAccountDto, UpdateBankAccountDto } from '../dto/create-bank.dto';
import { AccountConnectionType, AccountHealthStatus, AccountType, AuditLogCategory } from '@repo/db';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { HelperService } from './helper.service';
import { AccountsService } from './accounts.service';
import { FullAccount } from 'src/alerts/services/account-health.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvents } from 'src/notifications/notification.events';
import type { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { enumToText } from 'src/common/utils/string';

@Injectable()
export class BankAccountService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helperService: HelperService,
    private readonly accountsService: AccountsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async createBankAccount(
    bankAccount: CreateBankAccountDto,
    ownerUserId: string,
    userId: string,
    location?: RequestHint
  ) {
    const bankAccountData = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.create({
        data: {
          userId: ownerUserId,
          connectionType: AccountConnectionType.MANUAL,
          type: AccountType.BANK,
          subtype: bankAccount.subtype,
          healthStatus: AccountHealthStatus.HEALTHY,
          completenessPercentage: 100,
          healthScore: 100,
          lastSyncAt: new Date(),
        },
      });
      delete bankAccount.subtype;
      const bankAccountData = await tx.bankAccount.create({
        data: {
          accountId: account.id,
          ...bankAccount,
          maturityDate: bankAccount.maturityDate ? new Date(bankAccount.maturityDate) : undefined,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: bankAccountData,
        tx,
      });
      const auditPayload: AuditLogEvent = {
        activity: 'Bank account created',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };

      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);
      return bankAccountData;
    });
    const accountSubtypeLabel = enumToText(bankAccount.subtype, false);
    const accountTypeLabel = enumToText(AccountType.BANK, false);
    const payload: AccountUpdatePayload = {
      userId: ownerUserId,
      updateTitle: `${accountTypeLabel} account added`,
      updateDetails: `A new ${accountSubtypeLabel} ${accountTypeLabel} account was added. Please log into the portal to see the updates.`,
    };
    this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);
    await this.accountsService.evaluateAccountHealth({ ownerUserId, accountId: bankAccountData.accountId });
    return bankAccountData;
  }

  async updateBankAccount(
    bankAccount: UpdateBankAccountDto,
    ownerUserId: string,
    accountId: string,
    userId: string,
    location?: RequestHint
  ) {
    const data = await this.prisma.$transaction(async (tx) => {
      const account = await tx.account.findUnique({
        where: { id: accountId, userId: ownerUserId },
        include: {
          bankAccount: true,
        },
      });
      if (!account) {
        throw new NotFoundException('Account not found to update');
      }
      if (account.type !== AccountType.BANK) {
        throw new BadRequestException('Account is not a bank account');
      }
      delete bankAccount.subtype;
      const bankAccountData = await tx.bankAccount.update({
        where: { accountId: account.id },
        data: {
          ...bankAccount,
          maturityDate: bankAccount.maturityDate ? new Date(bankAccount.maturityDate) : undefined,
        },
      });
      await this.helperService.updateAccountCompleteness({
        accountId: account.id,
        type: account.type,
        subtype: account.subtype,
        accountData: bankAccountData,
        tx,
      });
      const updateAuditPayload: AuditLogEvent = {
        activity: 'Bank account updated',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };

      this.eventEmitter.emit(AuditEvents.LOG, updateAuditPayload);
      return { oldAccount: account, bankAccount: bankAccountData };
    });
    await this.accountsService.evaluateAccountHealth({
      ownerUserId,
      accountId: data.oldAccount.id,
      previousAccount: data.oldAccount as FullAccount,
    });
    return data.bankAccount;
  }
}
