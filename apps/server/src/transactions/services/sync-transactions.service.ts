import { PrismaService } from 'src/prisma/prisma.service';
import { PlaidItem, Prisma, PlaidItemStatus, AlertType, RiskLevel } from '@repo/db';
import { RemovedTransaction, Transaction as PlaidTransaction, TransactionsSyncRequest } from 'plaid';
import { BadRequestException, Injectable, Logger, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { PlaidService } from 'src/accounts/services/plaid.service';
import { SyncTransactionsResult, SyncTransactionsItemResult } from '@repo/shared-types/types';
import { TransactionRiskAssessmentService } from '../../alerts/services/risk-assessment.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvents } from 'src/notifications/notification.events';
import { AlertsSummaryPayload } from 'src/notifications/helpers/notification-payloads';

@Injectable()
export class SyncTransactionsService {
  private logger = new Logger(SyncTransactionsService.name);
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => PlaidService))
    private readonly plaidService: PlaidService,
    private readonly riskAssessmentService: TransactionRiskAssessmentService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  private async getLastSyncedTransactionCursor(userId: string, plaidItemId: string): Promise<string | undefined> {
    const plaidItem = await this.prisma.plaidItem.findUnique({
      where: { id: plaidItemId, userId },
    });
    return plaidItem?.transactionCursor || undefined;
  }

  /**
   * Process risk assessment for synced transactions in batches
   * This runs asynchronously after sync completion to avoid blocking
   */
  private async processRiskAssessmentForSyncedTransactions(userId: string, transactionIds: string[]): Promise<void> {
    if (transactionIds.length === 0) return;

    this.logger.log(`Starting batch risk assessment for ${transactionIds.length} synced transactions`);

    try {
      const batchSize = 10;
      let processedCount = 0;

      for (let i = 0; i < transactionIds.length; i += batchSize) {
        const batchIds = transactionIds.slice(i, i + batchSize);

        const transactions = await this.prisma.transaction.findMany({
          where: {
            id: { in: batchIds },
            userId,
          },
          include: {
            account: true,
          },
        });

        const summary: AlertsSummaryPayload = {
          userId,
          alerts: {
            [RiskLevel.MEDIUM]: [],
            [RiskLevel.HIGH]: [],
            [RiskLevel.CRITICAL]: [],
          },
        };

        const riskAssessmentPromises = transactions.map(async (transaction) => {
          const riskResults = await this.riskAssessmentService.assessTransactionRisk(transaction);

          for (const riskResult of riskResults) {
            await this.prisma.alert.create({
              data: {
                transactionId: transaction.id,
                userId: userId,
                alertType: AlertType.TRANSACTION,
                riskLevel: riskResult.riskLevel,
                title: riskResult.title,
                description: riskResult.description,
              },
            });

            if (
              riskResult.riskLevel === RiskLevel.MEDIUM ||
              riskResult.riskLevel === RiskLevel.HIGH ||
              riskResult.riskLevel === RiskLevel.CRITICAL
            ) {
              const title = riskResult.title ?? 'Transaction Alert';
              summary.alerts[riskResult.riskLevel]?.push(title);
            }
          }
        });

        await Promise.allSettled(riskAssessmentPromises);

        const hasActionableAlerts = Object.values(summary.alerts).some((alerts) => (alerts?.length ?? 0) > 0);
        if (hasActionableAlerts) {
          this.eventEmitter.emit(NotificationEvents.FINANCIAL_ALERTS, summary);
        }

        processedCount += batchIds.length;
        this.logger.debug(
          `Processed batch ${Math.ceil((i + batchSize) / batchSize)}/${Math.ceil(transactionIds.length / batchSize)} - ${processedCount}/${transactionIds.length} transactions`
        );
      }

      this.logger.log(`Risk assessment completed: ${processedCount} transactions processed`);
    } catch (error) {
      this.logger.error('Batch risk assessment failed:', error);
    }
  }

  async syncTransactionsForUser({
    userId,
    plaidItemId,
  }: {
    userId: string;
    plaidItemId?: string;
  }): Promise<SyncTransactionsResult> {
    const logContext = plaidItemId ? `item ${plaidItemId}` : 'all items';
    this.logger.log(`Syncing transactions for user ${userId} (${logContext})`);

    try {
      // Fetch all PlaidItems for the user
      const plaidItems = await this.prisma.plaidItem.findMany({
        where: { userId },
      });

      if (!plaidItems || plaidItems.length === 0) {
        this.logger.error('No connected Plaid accounts found for user');
        throw new NotFoundException('User has no connected Plaid accounts');
      }

      // Filter to specific item if targetPlaidItemId is provided
      const itemsToSync = plaidItemId ? plaidItems.filter((item) => item.id === plaidItemId) : plaidItems;

      if (itemsToSync.length === 0) {
        throw new NotFoundException(`Plaid item ${plaidItemId} not found for user ${userId}`);
      }

      const syncPromises = itemsToSync.map(async (item) => {
        try {
          this.logger.log(`Syncing transactions for Plaid item ${item.id} for user ${userId}`);
          return await this.syncTransactionsForItem(item);
        } catch (error) {
          this.logger.error(`Failed to sync transactions for item ${item.id}:`, error);

          const plaidErrorCode = error?.response?.data?.error_code;
          if (plaidErrorCode === 'ITEM_LOGIN_REQUIRED' || plaidErrorCode === 'INVALID_ACCESS_TOKEN') {
            await this.prisma.plaidItem.update({
              where: { id: item.id },
              data: { status: PlaidItemStatus.INACTIVE },
            });
            this.logger.warn(`Marked PlaidItem ${item.id} as expired due to ${plaidErrorCode}`);
          }

          return { transactionsSynced: 0 };
        }
      });
      const results = await Promise.allSettled(syncPromises);
      const totalTransactionsSynced = results.reduce((total, result) => {
        if (result.status === 'fulfilled') {
          return total + (result.value.transactionsSynced || 0);
        }
        return total;
      }, 0);

      this.logger.log(
        `Transaction sync completed for user ${userId}: ${totalTransactionsSynced} total transactions synced`
      );

      return {
        totalTransactionsSynced: totalTransactionsSynced,
        success: true,
        message: `Successfully synced ${totalTransactionsSynced} transactions`,
      };
    } catch (error) {
      this.logger.error(`Failed to sync transactions for user ${userId}:`, error);
      throw error instanceof NotFoundException ? error : new BadRequestException('Failed to sync transactions');
    }
  }

  async syncTransactionsForItem(plaidItem: PlaidItem): Promise<SyncTransactionsItemResult> {
    const userId = plaidItem.userId;
    let cursor = await this.getLastSyncedTransactionCursor(userId, plaidItem.id);

    const added: Array<PlaidTransaction> = [];
    const modified: Array<PlaidTransaction> = [];
    const removed: Array<RemovedTransaction> = [];
    let hasMore = true;

    while (hasMore) {
      const request: TransactionsSyncRequest = {
        access_token: plaidItem.accessToken,
        cursor: cursor || undefined,
      };
      const response = await this.plaidService.plaidClient.transactionsSync(request);
      const data = response.data;

      added.push(...data.added);
      modified.push(...data.modified);
      removed.push(...data.removed);

      cursor = data.next_cursor;
      hasMore = data.has_more;
    }

    return await this.applyTransactionUpdates({
      userId,
      plaidItemId: plaidItem.id,
      added,
      modified,
      removed,
      cursor,
    });
  }

  private async applyTransactionUpdates({
    userId,
    plaidItemId,
    added,
    modified,
    removed,
    cursor,
  }: {
    userId: string;
    plaidItemId: string;
    added: Array<PlaidTransaction>;
    modified: Array<PlaidTransaction>;
    removed: Array<RemovedTransaction>;
    cursor: string | undefined;
  }) {
    const transactionsToCreate: Array<Prisma.TransactionCreateManyInput> = [];
    const transactionsToUpdate: Array<Prisma.TransactionUpdateManyMutationInput> = [];
    const transactionsToDelete: Array<string> = [];

    const createdTransactionIds: string[] = [];
    const modifiedTransactionIds: string[] = [];

    const getTransactionObject = (
      transaction: PlaidTransaction,
      dbAccountId: string
    ): Prisma.TransactionCreateManyInput => {
      let category = transaction.personal_finance_category?.primary;
      if (!category || category.trim().toLowerCase() === 'other') {
        category = undefined;
      }
      return {
        plaidTransactionId: transaction.transaction_id,
        amount: transaction.amount,
        accountOwner: transaction.account_owner,
        category: category,
        detailedCategory: transaction.personal_finance_category?.detailed,
        authorizedDate: transaction.authorized_date ? new Date(transaction.authorized_date) : null,
        authorizedDateTime: transaction.authorized_datetime ? new Date(transaction.authorized_datetime) : null,
        paymentChannel: transaction.payment_channel,
        transactionCode: transaction.transaction_code,
        description: transaction.original_description,
        merchantName: transaction.merchant_name,
        pending: transaction.pending,
        isoCurrencyCode: transaction.iso_currency_code,
        date: new Date(transaction.date),
        datetime: transaction.datetime ? new Date(transaction.datetime) : null,
        location: transaction.location as unknown as Prisma.InputJsonValue,
        accountId: dbAccountId,
        userId: userId,
      };
    };

    for (const transaction of added) {
      const plaidAccount = await this.prisma.plaidAccount.findFirst({
        where: {
          accountIdentifier: transaction.account_id,
          plaidItemId: plaidItemId,
        },
      });
      if (!plaidAccount) {
        continue;
      }

      const dbAccountId = plaidAccount.accountId;
      transactionsToCreate.push(getTransactionObject(transaction, dbAccountId));
    }

    for (const transaction of modified) {
      const plaidAccount = await this.prisma.plaidAccount.findFirst({
        where: {
          accountIdentifier: transaction.account_id,
          plaidItemId: plaidItemId,
        },
      });
      if (!plaidAccount) {
        continue;
      }

      const existingTransaction = await this.prisma.transaction.findFirst({
        where: {
          plaidTransactionId: transaction.transaction_id,
          userId: userId,
        },
        select: { id: true },
      });

      if (existingTransaction) {
        const dbAccountId = plaidAccount.accountId;
        transactionsToUpdate.push(getTransactionObject(transaction, dbAccountId));
        modifiedTransactionIds.push(existingTransaction.id);
      }
    }

    for (const transaction of removed) {
      transactionsToDelete.push(transaction.transaction_id);
    }

    if (transactionsToCreate.length > 0) {
      const createdTransactions = await this.prisma.$transaction(async (tx) => {
        return await tx.transaction.createManyAndReturn({
          data: transactionsToCreate,
          select: { id: true },
        });
      });
      createdTransactionIds.push(...createdTransactions.map((t) => t.id));
    }
    if (transactionsToUpdate.length > 0) {
      await this.prisma.$transaction(async (tx) => {
        await tx.transaction.updateMany({
          data: transactionsToUpdate,
        });
      });
    }
    if (transactionsToDelete.length > 0) {
      await this.prisma.$transaction(async (tx) => {
        await tx.transaction.deleteMany({
          where: {
            plaidTransactionId: {
              in: transactionsToDelete,
            },
          },
        });
      });
    }
    // Sync cursor in PlaidItem
    await this.prisma.plaidItem.update({
      where: { id: plaidItemId },
      data: { transactionCursor: cursor },
    });

    const allTransactionIdsForRiskAssessment = [...createdTransactionIds, ...modifiedTransactionIds];
    if (allTransactionIdsForRiskAssessment.length > 0) {
      await this.processRiskAssessmentForSyncedTransactions(userId, allTransactionIdsForRiskAssessment);
    }
    return {
      success: true,
      plaidItemId: plaidItemId,
      transactionsSynced: transactionsToCreate.length + transactionsToUpdate.length + transactionsToDelete.length,
      transactionsAdded: transactionsToCreate.length,
      transactionsModified: transactionsToUpdate.length,
      transactionsDeleted: transactionsToDelete.length,
    };
  }
}
