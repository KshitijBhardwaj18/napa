import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { SyncTransactionsService } from '../services/sync-transactions.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { PlaidService } from 'src/accounts/services/plaid.service';
import { TransactionRiskAssessmentService } from 'src/alerts/services/risk-assessment.service';
import { AlertType, PlaidItemStatus } from '@repo/db';

describe('SyncTransactionsService', () => {
  let service: SyncTransactionsService;

  const mockPrismaService = {
    plaidItem: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    plaidAccount: {
      findFirst: jest.fn(),
    },
    transaction: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
    alert: {
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const mockPlaidService = {
    plaidClient: {
      transactionsSync: jest.fn(),
    },
  };

  const mockRiskAssessmentService = {
    assessTransactionRisk: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SyncTransactionsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: PlaidService, useValue: mockPlaidService },
        { provide: TransactionRiskAssessmentService, useValue: mockRiskAssessmentService },
      ],
    }).compile();

    service = module.get<SyncTransactionsService>(SyncTransactionsService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('syncTransactionsForUser', () => {
    it('should throw NotFoundException when no plaid items exist', async () => {
      mockPrismaService.plaidItem.findMany.mockResolvedValue([]);

      await expect(service.syncTransactionsForUser({ userId: 'u1' })).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when plaidItemId is not found for user', async () => {
      mockPrismaService.plaidItem.findMany.mockResolvedValue([{ id: 'pi-1', userId: 'u1' }]);

      await expect(service.syncTransactionsForUser({ userId: 'u1', plaidItemId: 'missing' })).rejects.toThrow(
        NotFoundException
      );
    });

    it('should sync all items and return total synced count', async () => {
      mockPrismaService.plaidItem.findMany.mockResolvedValue([
        { id: 'pi-1', userId: 'u1' },
        { id: 'pi-2', userId: 'u1' },
      ]);

      jest
        .spyOn(service, 'syncTransactionsForItem')
        .mockResolvedValueOnce({ transactionsSynced: 2 } as any)
        .mockResolvedValueOnce({ transactionsSynced: 3 } as any);

      const result = await service.syncTransactionsForUser({ userId: 'u1' });

      expect(result).toEqual(
        expect.objectContaining({
          success: true,
          totalTransactionsSynced: 5,
        })
      );
    });

    it('should mark item inactive when Plaid error indicates login required and continue', async () => {
      mockPrismaService.plaidItem.findMany.mockResolvedValue([{ id: 'pi-1', userId: 'u1' }]);

      jest.spyOn(service, 'syncTransactionsForItem').mockRejectedValue({
        response: { data: { error_code: 'ITEM_LOGIN_REQUIRED' } },
      });

      const result = await service.syncTransactionsForUser({ userId: 'u1' });

      expect(mockPrismaService.plaidItem.update).toHaveBeenCalledWith({
        where: { id: 'pi-1' },
        data: { status: PlaidItemStatus.INACTIVE },
      });
      expect(result.success).toBe(true);
      expect(result.totalTransactionsSynced).toBe(0);
    });

    it('should handle a rejected item promise (e.g., update fails inside catch) and still return success', async () => {
      mockPrismaService.plaidItem.findMany.mockResolvedValue([{ id: 'pi-1', userId: 'u1' }]);
      mockPrismaService.plaidItem.update.mockRejectedValueOnce(new Error('db-down'));

      jest.spyOn(service, 'syncTransactionsForItem').mockRejectedValue({
        response: { data: { error_code: 'ITEM_LOGIN_REQUIRED' } },
      });

      const result = await service.syncTransactionsForUser({ userId: 'u1' });

      expect(result.success).toBe(true);
      expect(result.totalTransactionsSynced).toBe(0);
    });

    it('should wrap non-NotFound errors in BadRequestException', async () => {
      mockPrismaService.plaidItem.findMany.mockRejectedValue(new Error('db-down'));

      await expect(service.syncTransactionsForUser({ userId: 'u1' })).rejects.toThrow(BadRequestException);
    });

    it('should not mark item inactive when Plaid error code is not login/access-token related', async () => {
      mockPrismaService.plaidItem.findMany.mockResolvedValue([{ id: 'pi-1', userId: 'u1' }]);

      jest.spyOn(service, 'syncTransactionsForItem').mockRejectedValue({
        response: { data: { error_code: 'SOME_OTHER_ERROR' } },
      });

      const result = await service.syncTransactionsForUser({ userId: 'u1' });

      expect(mockPrismaService.plaidItem.update).not.toHaveBeenCalled();
      expect(result.success).toBe(true);
      expect(result.totalTransactionsSynced).toBe(0);
    });

    it('should mark item inactive when Plaid error indicates INVALID_ACCESS_TOKEN', async () => {
      mockPrismaService.plaidItem.findMany.mockResolvedValue([{ id: 'pi-1', userId: 'u1' }]);

      jest.spyOn(service, 'syncTransactionsForItem').mockRejectedValue({
        response: { data: { error_code: 'INVALID_ACCESS_TOKEN' } },
      });

      await service.syncTransactionsForUser({ userId: 'u1' });

      expect(mockPrismaService.plaidItem.update).toHaveBeenCalledWith({
        where: { id: 'pi-1' },
        data: { status: PlaidItemStatus.INACTIVE },
      });
    });
  });

  describe('syncTransactionsForItem', () => {
    it('should sync pages and apply updates (create/update/delete + cursor update + risk assessment)', async () => {
      mockPrismaService.plaidItem.findUnique.mockResolvedValue({ transactionCursor: 'cur-1' });

      mockPlaidService.plaidClient.transactionsSync
        .mockResolvedValueOnce({
          data: {
            added: [
              {
                transaction_id: 'a-1',
                account_id: 'pa-missing',
                amount: 1,
                date: '2025-01-01',
                payment_channel: 'ONLINE',
              },
              {
                transaction_id: 'a-2',
                account_id: 'pa-1',
                amount: 2,
                date: '2025-01-02',
                payment_channel: 'ONLINE',
                personal_finance_category: { primary: 'OTHER', detailed: 'x' },
              },
            ],
            modified: [
              {
                transaction_id: 'm-skip-pa',
                account_id: 'pa-missing',
                amount: 3,
                date: '2025-01-03',
                payment_channel: 'POS',
              },
              {
                transaction_id: 'm-no-existing',
                account_id: 'pa-1',
                amount: 4,
                date: '2025-01-04',
                payment_channel: 'POS',
              },
              {
                transaction_id: 'm-1',
                account_id: 'pa-1',
                amount: 5,
                date: '2025-01-05',
                payment_channel: 'POS',
                authorized_date: '2025-01-05',
                authorized_datetime: '2025-01-05T10:00:00Z',
                datetime: '2025-01-05T10:05:00Z',
                location: { region: 'CA' },
                iso_currency_code: 'USD',
                original_description: 'd',
                merchant_name: 'm',
                pending: false,
                personal_finance_category: { primary: 'FOOD', detailed: 'y' },
              },
            ],
            removed: [{ transaction_id: 'r-1' }],
            next_cursor: 'cur-2',
            has_more: true,
          },
        })
        .mockResolvedValueOnce({
          data: {
            added: [],
            modified: [],
            removed: [],
            next_cursor: 'cur-3',
            has_more: false,
          },
        });

      mockPrismaService.plaidAccount.findFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ accountId: 'acc-1' })
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ accountId: 'acc-1' })
        .mockResolvedValueOnce({ accountId: 'acc-1' });

      mockPrismaService.transaction.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'db-m-1' });

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          transaction: {
            createManyAndReturn: jest.fn().mockResolvedValue([{ id: 'db-a-2' }]),
            updateMany: jest.fn().mockResolvedValue({ count: 1 }),
            deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
          },
        };
        return await callback(tx);
      });

      mockPrismaService.transaction.findMany.mockResolvedValue([
        { id: 'db-a-2', userId: 'u1', account: { id: 'acc-1' } },
        { id: 'db-m-1', userId: 'u1', account: { id: 'acc-1' } },
      ]);
      mockRiskAssessmentService.assessTransactionRisk
        .mockResolvedValueOnce([{ riskLevel: 'LOW', title: 't', description: 'd' }])
        .mockRejectedValueOnce(new Error('rule-failed'));

      const result = await service.syncTransactionsForItem({
        id: 'pi-1',
        userId: 'u1',
        accessToken: 'at',
      } as any);

      expect(mockPlaidService.plaidClient.transactionsSync).toHaveBeenCalledTimes(2);

      expect(mockPrismaService.plaidItem.update).toHaveBeenCalledWith({
        where: { id: 'pi-1' },
        data: { transactionCursor: 'cur-3' },
      });

      expect(mockPrismaService.alert.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          alertType: AlertType.TRANSACTION,
          userId: 'u1',
        }),
      });

      expect(result).toEqual(
        expect.objectContaining({
          success: true,
          plaidItemId: 'pi-1',
          transactionsAdded: 1,
          transactionsModified: 1,
          transactionsDeleted: 1,
          transactionsSynced: 3,
        })
      );
    });

    it('should not run risk assessment when no created/modified ids exist', async () => {
      mockPrismaService.plaidItem.findUnique.mockResolvedValue({ transactionCursor: undefined });
      mockPlaidService.plaidClient.transactionsSync.mockResolvedValueOnce({
        data: { added: [], modified: [], removed: [], next_cursor: 'c1', has_more: false },
      });

      const result = await service.syncTransactionsForItem({
        id: 'pi-1',
        userId: 'u1',
        accessToken: 'at',
      } as any);

      expect(mockPrismaService.transaction.findMany).not.toHaveBeenCalled();
      expect(mockRiskAssessmentService.assessTransactionRisk).not.toHaveBeenCalled();
      expect(result.transactionsSynced).toBe(0);
    });

    it('should swallow batch risk assessment errors', async () => {
      mockPrismaService.plaidItem.findUnique.mockResolvedValue({ transactionCursor: undefined });
      mockPlaidService.plaidClient.transactionsSync.mockResolvedValueOnce({
        data: {
          added: [
            { transaction_id: 'a-1', account_id: 'pa-1', amount: 1, date: '2025-01-01', payment_channel: 'ONLINE' },
          ],
          modified: [],
          removed: [],
          next_cursor: 'c1',
          has_more: false,
        },
      });

      mockPrismaService.plaidAccount.findFirst.mockResolvedValue({ accountId: 'acc-1' });
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          transaction: {
            createManyAndReturn: jest.fn().mockResolvedValue([{ id: 'db-a-1' }]),
            updateMany: jest.fn(),
            deleteMany: jest.fn(),
          },
        };
        return await callback(tx);
      });

      mockPrismaService.transaction.findMany.mockRejectedValue(new Error('boom'));

      const result = await service.syncTransactionsForItem({
        id: 'pi-1',
        userId: 'u1',
        accessToken: 'at',
      } as any);

      expect(result.success).toBe(true);
    });

    it('should return early when asked to process risk assessment for an empty list', async () => {
      await (service as any).processRiskAssessmentForSyncedTransactions('u1', []);

      expect(mockPrismaService.transaction.findMany).not.toHaveBeenCalled();
      expect(mockPrismaService.alert.create).not.toHaveBeenCalled();
    });
  });
});
