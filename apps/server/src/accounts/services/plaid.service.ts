import { BadRequestException, Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import {
  Account,
  AccountConnectionType,
  AccountType,
  AccountHealthStatus,
  PlaidItem,
  PlaidItemStatus,
  AuditLogCategory,
} from '@repo/db';
import { Configuration, PlaidApi, PlaidEnvironments, CountryCode, Products, LinkTokenCreateRequest } from 'plaid';
import { config } from 'src/common/config';
import { PrismaService } from 'src/prisma/prisma.service';
import { HelperService } from './helper.service';
import { SyncTransactionsService } from 'src/transactions/services/sync-transactions.service';
import { AccountsService } from './accounts.service';
import { mapPlaidLiabilityToDb, type PlaidLiabilityPayload } from '../utils/plaid-liability.mapper';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RequestHint } from '@repo/shared-types/types';
import { AuditEvents, AuditLogEvent } from 'src/audit-logs/audit-logs.events';
import { NotificationEvents } from 'src/notifications/notification.events';
import type { AccountUpdatePayload } from 'src/notifications/helpers/notification-payloads';
import { enumToText } from 'src/common/utils/string';

@Injectable()
export class PlaidService {
  private readonly logger = new Logger(PlaidService.name);
  public plaidClient: PlaidApi;

  constructor(
    private readonly prisma: PrismaService,
    private readonly helperService: HelperService,
    @Inject(forwardRef(() => SyncTransactionsService))
    private readonly syncTransactionsService: SyncTransactionsService,
    private readonly eventEmitter: EventEmitter2,
    @Inject(forwardRef(() => AccountsService))
    private readonly accountsService: AccountsService
  ) {
    const configuration = new Configuration({
      basePath: PlaidEnvironments[config.plaid.environment as keyof typeof PlaidEnvironments],
      baseOptions: {
        headers: {
          'PLAID-CLIENT-ID': config.plaid.clientId,
          'PLAID-SECRET': config.plaid.secret,
        },
      },
    });

    this.plaidClient = new PlaidApi(configuration);
  }

  private async fetchLiabilitiesByAccountId(accessToken: string) {
    const map = new Map<string, PlaidLiabilityPayload>();
    try {
      const response = await this.plaidClient.liabilitiesGet({ access_token: accessToken });
      const { credit, mortgage, student } = response.data.liabilities;

      if (credit?.length) {
        for (const item of credit) {
          if (item.account_id) map.set(item.account_id, { type: 'credit', data: item });
        }
      }
      if (mortgage?.length) {
        for (const item of mortgage) {
          map.set(item.account_id, { type: 'mortgage', data: item });
        }
      }
      if (student?.length) {
        for (const item of student) {
          if (item.account_id) map.set(item.account_id, { type: 'student', data: item });
        }
      }
    } catch (err) {
      this.logger.warn(
        'Liabilities get failed (item may not have liabilities product), skipping liability enrichment',
        err
      );
    }
    return map;
  }

  async removeItem(accessToken: string) {
    try {
      await this.plaidClient.itemRemove({ access_token: accessToken });
      this.logger.log('Successfully removed item from Plaid');
    } catch (error) {
      this.logger.error('Failed to remove item from Plaid', error);
    }
  }

  async createLinkToken(ownerUserId: string, products: Products[]) {
    try {
      const productsToUse = [Products.Transactions, ...products];
      const request: LinkTokenCreateRequest = {
        user: {
          client_user_id: ownerUserId,
        },
        client_name: 'Sentinel',
        products: productsToUse,
        country_codes: [CountryCode.Us],
        language: 'en',
      };

      const response = await this.plaidClient.linkTokenCreate(request);
      return response.data.link_token;
    } catch {
      throw new BadRequestException('Something went wrong while connecting to plaid');
    }
  }

  async exchangePublicToken(publicToken: string, ownerUserId: string, userId: string, location: RequestHint) {
    try {
      const exchangeResponse = await this.plaidClient.itemPublicTokenExchange({
        public_token: publicToken,
      });

      const newAccessToken = exchangeResponse.data.access_token;

      if (!newAccessToken) {
        throw new BadRequestException('No access token returned from Plaid');
      }

      const itemResp = await this.plaidClient.itemGet({
        access_token: newAccessToken,
      });
      const item = itemResp.data.item;

      const institutionIdentifier = item.institution_id || '';
      const institutionName = item.institution_name || 'Unknown Institution';

      const plaidItem = await this.prisma.plaidItem.upsert({
        where: {
          itemIdentifier: item.item_id,
        },
        create: {
          userId: ownerUserId,
          accessToken: newAccessToken,
          itemIdentifier: item.item_id,
          institutionIdentifier: institutionIdentifier,
          institutionName: institutionName,
          status: PlaidItemStatus.ACTIVE,
        },
        update: {
          institutionIdentifier,
          institutionName,
          accessToken: newAccessToken,
          status: PlaidItemStatus.ACTIVE,
        },
      });

      const auditPayload: AuditLogEvent = {
        activity: 'Plaid Account Linked',
        category: AuditLogCategory.ACCOUNT,
        actorUserId: userId,
        targetUserId: ownerUserId,
        location,
      };
      this.eventEmitter.emit(AuditEvents.LOG, auditPayload);

      return await this.syncAccounts({ plaidItem, skipTransactionSync: false });
    } catch (error) {
      this.logger.error('Error exchanging public token', error);
      throw new BadRequestException('Something went wrong while connecting your accounts');
    }
  }

  async syncAccounts({
    plaidItem,
    skipTransactionSync = false,
  }: {
    plaidItem: PlaidItem;
    skipTransactionSync?: boolean;
  }) {
    try {
      this.logger.log(`Syncing accounts for PlaidItem ${plaidItem.id} (${plaidItem.institutionName})`);

      const accountsResp = await this.plaidClient.accountsGet({
        access_token: plaidItem.accessToken,
      });
      const accounts = accountsResp.data.accounts;

      this.logger.log(`Found ${accounts.length} accounts from Plaid`);

      const liabilitiesByAccountId = await this.fetchLiabilitiesByAccountId(plaidItem.accessToken);

      const duplicateAccounts: Account[] = [];
      const newAccounts: Account[] = [];

      for (const account of accounts) {
        const plaidAccountType = account.type || 'OTHER';
        const plaidAccountSubtype = account.subtype || 'OTHER';

        const { type: accountType, subtype: accountSubtype } =
          this.helperService.getTypeAndSubtypeFromPlaidAccount(account);

        const existingAccount = await this.prisma.account.findFirst({
          where: {
            userId: plaidItem.userId,
            plaidAccount: {
              institutionIdentifier: plaidItem.institutionIdentifier,
              maskedAccountNumber: account.mask || '',
              type: plaidAccountType,
              subtype: plaidAccountSubtype,
            },
          },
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

        if (existingAccount) {
          duplicateAccounts.push(existingAccount);
          const updatedAccount = await this.prisma.account.update({
            where: { id: existingAccount.id },
            data: {
              healthStatus: AccountHealthStatus.HEALTHY,
              healthScore: 70,
              type: accountType,
              subtype: accountSubtype,
              lastSyncAt: new Date(),
              plaidAccount: {
                update: {
                  lastSyncedAt: new Date(),
                  currentBalance: account.balances.current || 0,
                  availableBalance: account.balances.available,
                  accountName: account.name,
                  maskedAccountNumber: account.mask || '',
                  accountIdentifier: account.account_id,
                },
              },
            },
            include: {
              plaidAccount: true,
            },
          });
          const accountData = await this.helperService.upsertPlaidAccountBasedOnType({
            accountId: updatedAccount.id,
            rawPlaidAccount: account,
            type: accountType,
            plaidItem: plaidItem,
          });
          if (accountType === AccountType.LIABILITY) {
            const liabilityPayload = liabilitiesByAccountId.get(account.account_id);
            if (liabilityPayload) {
              const data = mapPlaidLiabilityToDb(liabilityPayload);
              await this.prisma.liabilityAccount.update({
                where: { accountId: updatedAccount.id },
                data,
              });
            }
          }
          await this.helperService.updateAccountCompleteness({
            accountId: updatedAccount.id,
            type: accountType,
            subtype: accountSubtype,
            accountData: accountData,
            tx: this.prisma,
          });
        } else {
          const newAccount = await this.prisma.account.create({
            data: {
              userId: plaidItem.userId,
              connectionType: AccountConnectionType.PLAID,
              healthStatus: AccountHealthStatus.HEALTHY,
              healthScore: 70,
              completenessPercentage: 50,
              type: accountType,
              subtype: accountSubtype,
              lastSyncAt: new Date(),
              plaidAccount: {
                create: {
                  accountName: account.name,
                  institutionName: plaidItem.institutionName,
                  currentBalance: account.balances.current || 0,
                  availableBalance: account.balances.available,
                  currency: account.balances.iso_currency_code || '',
                  institutionIdentifier: plaidItem.institutionIdentifier,
                  maskedAccountNumber: account.mask || '',
                  type: plaidAccountType,
                  subtype: plaidAccountSubtype,
                  lastSyncedAt: new Date(),
                  plaidItemId: plaidItem.id,
                  accountIdentifier: account.account_id,
                },
              },
            },
            include: {
              plaidAccount: true,
            },
          });
          const accountData = await this.helperService.upsertPlaidAccountBasedOnType({
            accountId: newAccount.id,
            rawPlaidAccount: account,
            type: accountType,
            plaidItem: plaidItem,
          });
          if (accountType === AccountType.LIABILITY) {
            const liabilityPayload = liabilitiesByAccountId.get(account.account_id);
            if (liabilityPayload) {
              const data = mapPlaidLiabilityToDb(liabilityPayload);
              await this.prisma.liabilityAccount.update({
                where: { accountId: newAccount.id },
                data,
              });
            }
          }
          await this.helperService.updateAccountCompleteness({
            accountId: newAccount.id,
            type: accountType,
            subtype: accountSubtype,
            accountData: accountData,
            tx: this.prisma,
          });
          newAccounts.push(newAccount);

          const accountTypeLabel = enumToText(accountType, false);
          const accountSubtypeLabel = enumToText(accountSubtype, false);
          const payload: AccountUpdatePayload = {
            userId: plaidItem.userId,
            updateTitle: `${accountTypeLabel} account added`,
            updateDetails: `A new ${accountSubtypeLabel} ${accountTypeLabel} account was added via ${plaidItem.institutionName ?? 'Plaid'}. Please log into the portal to see the updates.`,
          };
          this.eventEmitter.emit(NotificationEvents.ACCOUNT_UPDATE, payload);
        }
      }

      this.logger.log(`Sync complete: ${newAccounts.length} new, ${duplicateAccounts.length} duplicate`);
      for (const account of newAccounts) {
        await this.accountsService.evaluateAccountHealth({ ownerUserId: plaidItem.userId, accountId: account.id });
      }
      for (const account of duplicateAccounts) {
        await this.accountsService.evaluateAccountHealth({
          ownerUserId: plaidItem.userId,
          accountId: account.id,
          previousAccount: account,
        });
      }

      // Sync transactions for this plaid item
      if (!skipTransactionSync) {
        await this.syncTransactionsService.syncTransactionsForItem(plaidItem);
      }

      return {
        success: true,
        message: 'Accounts synced successfully',
        duplicateAccounts,
        newAccounts,
      };
    } catch (error) {
      this.logger.error('Error syncing accounts', error);
      throw new BadRequestException('Error syncing accounts');
    }
  }
}
