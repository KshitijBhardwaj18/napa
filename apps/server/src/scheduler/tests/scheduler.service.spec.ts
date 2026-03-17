import { Test, TestingModule } from '@nestjs/testing';
import { SchedulerService } from '../scheduler.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { SnapshotService } from 'src/accounts/services/snapshot.service';
import { PlaidService } from 'src/accounts/services/plaid.service';
import { SyncTransactionsService } from 'src/transactions/services/sync-transactions.service';

describe('SchedulerService', () => {
  let service: SchedulerService;

  const mockPrisma = {
    user: { findMany: jest.fn() },
    account: { findMany: jest.fn() },
    plaidItem: { findMany: jest.fn() },
  };

  const mockSnapshotService = { createSnapshotOfAccount: jest.fn() };
  const mockPlaidService = { syncAccounts: jest.fn() };
  const mockSyncTransactionsService = { syncTransactionsForUser: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SchedulerService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: SnapshotService, useValue: mockSnapshotService },
        { provide: PlaidService, useValue: mockPlaidService },
        { provide: SyncTransactionsService, useValue: mockSyncTransactionsService },
      ],
    }).compile();

    service = module.get<SchedulerService>(SchedulerService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─── createSnapshotOfAllUserAccounts ─────────────────────────────────

  describe('createSnapshotOfAllUserAccounts', () => {
    it('should return success summary when no users exist', async () => {
      mockPrisma.user.findMany.mockResolvedValue([]);

      const result = await service.createSnapshotOfAllUserAccounts();

      expect(result).toEqual({
        success: true,
        usersProcessed: 0,
        totalSnapshotsCreated: 0,
        totalSnapshotsFailed: 0,
        message: 'All snapshots created: 0 successful, 0 failed',
      });
    });

    it('should create snapshots for all accounts across users', async () => {
      mockPrisma.user.findMany.mockResolvedValue([{ id: 'u1', firstName: 'A', lastName: 'B' }]);
      mockPrisma.account.findMany.mockResolvedValue([
        { id: 'a1', type: 'BANK', subtype: 'CHECKING' },
        { id: 'a2', type: 'INVESTMENT', subtype: 'SECURITIES' },
      ]);
      mockSnapshotService.createSnapshotOfAccount.mockResolvedValue({});

      const result = await service.createSnapshotOfAllUserAccounts();

      expect(mockSnapshotService.createSnapshotOfAccount).toHaveBeenCalledTimes(2);
      expect(result).toEqual(
        expect.objectContaining({ success: true, totalSnapshotsCreated: 2, totalSnapshotsFailed: 0 })
      );
    });

    it('should continue on snapshot error and reflect failure in summary', async () => {
      mockPrisma.user.findMany.mockResolvedValue([{ id: 'u1', firstName: 'A', lastName: 'B' }]);
      mockPrisma.account.findMany.mockResolvedValue([
        { id: 'a1', type: 'BANK', subtype: 'CHECKING' },
        { id: 'a2', type: 'BANK', subtype: 'SAVINGS' },
      ]);
      mockSnapshotService.createSnapshotOfAccount.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('boom'));

      const result = await service.createSnapshotOfAllUserAccounts();

      expect(result).toEqual(
        expect.objectContaining({ success: false, totalSnapshotsCreated: 1, totalSnapshotsFailed: 1 })
      );
    });
  });

  // ─── syncTransactionsForAllUsers ─────────────────────────────────────

  describe('syncTransactionsForAllUsers', () => {
    it('should return success summary when no users exist', async () => {
      mockPrisma.user.findMany.mockResolvedValue([]);

      const result = await service.syncTransactionsForAllUsers();

      expect(result).toEqual({
        success: true,
        usersProcessed: 0,
        usersSuccessful: 0,
        usersFailed: 0,
        totalTransactionsSynced: 0,
        message: 'Daily transaction sync completed: 0 successful, 0 failed',
      });
    });

    it('should aggregate transaction counts across users', async () => {
      mockPrisma.user.findMany.mockResolvedValue([
        { id: 'u1', firstName: 'A', lastName: 'B' },
        { id: 'u2', firstName: 'C', lastName: 'D' },
      ]);
      mockSyncTransactionsService.syncTransactionsForUser
        .mockResolvedValueOnce({ totalTransactionsSynced: 3 })
        .mockResolvedValueOnce({ totalTransactionsSynced: 5 });

      const result = await service.syncTransactionsForAllUsers();

      expect(mockSyncTransactionsService.syncTransactionsForUser).toHaveBeenCalledTimes(2);
      expect(result).toEqual(
        expect.objectContaining({
          success: true,
          usersSuccessful: 2,
          totalTransactionsSynced: 8,
        })
      );
    });

    it('should handle undefined totalTransactionsSynced in result', async () => {
      mockPrisma.user.findMany.mockResolvedValue([{ id: 'u1', firstName: 'A', lastName: 'B' }]);
      mockSyncTransactionsService.syncTransactionsForUser.mockResolvedValue({});

      const result = await service.syncTransactionsForAllUsers();

      expect(result.totalTransactionsSynced).toBe(0);
      expect(result.usersSuccessful).toBe(1);
    });

    it('should continue on sync error and reflect failure in summary', async () => {
      mockPrisma.user.findMany.mockResolvedValue([
        { id: 'u1', firstName: 'A', lastName: 'B' },
        { id: 'u2', firstName: 'C', lastName: 'D' },
      ]);
      mockSyncTransactionsService.syncTransactionsForUser
        .mockResolvedValueOnce({ totalTransactionsSynced: 2 })
        .mockRejectedValueOnce(new Error('sync failed'));

      const result = await service.syncTransactionsForAllUsers();

      expect(result).toEqual(
        expect.objectContaining({
          success: false,
          usersSuccessful: 1,
          usersFailed: 1,
          totalTransactionsSynced: 2,
        })
      );
    });
  });

  // ─── syncAccountsForAllUsers ─────────────────────────────────────────

  describe('syncAccountsForAllUsers', () => {
    it('should return success summary when no plaid items exist', async () => {
      mockPrisma.plaidItem.findMany.mockResolvedValue([]);

      const result = await service.syncAccountsForAllUsers();

      expect(result).toEqual({
        success: true,
        itemsProcessed: 0,
        itemsSuccessful: 0,
        itemsFailed: 0,
        message: 'Daily account sync completed: 0 successful, 0 failed',
      });
    });

    it('should sync accounts for all plaid items', async () => {
      mockPrisma.plaidItem.findMany.mockResolvedValue([
        { id: 'pi-1', institutionName: 'Bank A', user: { id: 'u1', firstName: 'A', lastName: 'B' } },
        { id: 'pi-2', institutionName: 'Bank B', user: { id: 'u1', firstName: 'A', lastName: 'B' } },
      ]);
      mockPlaidService.syncAccounts.mockResolvedValue({});

      const result = await service.syncAccountsForAllUsers();

      expect(mockPlaidService.syncAccounts).toHaveBeenCalledTimes(2);
      expect(mockPlaidService.syncAccounts).toHaveBeenCalledWith(
        expect.objectContaining({ skipTransactionSync: true })
      );
      expect(result).toEqual(expect.objectContaining({ success: true, itemsSuccessful: 2, itemsFailed: 0 }));
    });

    it('should continue on sync error and reflect failure in summary', async () => {
      mockPrisma.plaidItem.findMany.mockResolvedValue([
        { id: 'pi-1', institutionName: 'Bank A', user: { id: 'u1', firstName: 'A', lastName: 'B' } },
        { id: 'pi-2', institutionName: 'Bank B', user: { id: 'u1', firstName: 'A', lastName: 'B' } },
      ]);
      mockPlaidService.syncAccounts.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('plaid down'));

      const result = await service.syncAccountsForAllUsers();

      expect(result).toEqual(expect.objectContaining({ success: false, itemsSuccessful: 1, itemsFailed: 1 }));
    });
  });
});
