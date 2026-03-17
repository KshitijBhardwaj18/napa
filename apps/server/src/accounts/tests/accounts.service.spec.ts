import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AccountsService } from '../services/accounts.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AccountConnectionType, AccountHealthStatus, AlertType, RiskLevel } from '@repo/db';
import { AccountHealthService } from 'src/alerts/services/account-health.service';

describe('AccountsService', () => {
  let service: AccountsService;
  let prismaService: jest.Mocked<PrismaService>;
  let accountHealthService: jest.Mocked<AccountHealthService>;

  const mockPrismaService = {
    $transaction: jest.fn(),
    account: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
    plaidItem: {
      deleteMany: jest.fn(),
    },
    alert: {
      findMany: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  };

  const mockAccountHealthService = {
    assessAccountHealth: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccountsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: AccountHealthService, useValue: mockAccountHealthService },
      ],
    }).compile();

    service = module.get<AccountsService>(AccountsService);
    prismaService = module.get(PrismaService);
    accountHealthService = module.get(AccountHealthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize with dependencies injected', () => {
    expect((service as any).prisma).toBe(mockPrismaService);
    expect((service as any).accountHealthService).toBe(mockAccountHealthService);
  });

  describe('getAccounts', () => {
    it('should return accounts for user', async () => {
      const mockAccounts = [{ id: 'account-1' }];
      mockPrismaService.account.findMany.mockResolvedValue(mockAccounts);

      const result = await service.getAccounts('user-123');

      expect(mockPrismaService.account.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        include: {
          plaidAccount: true,
          bankAccount: true,
          investmentAccount: true,
          investmentPreTaxAccount: true,
          liabilityAccount: true,
          lifeInsuranceAccount: true,
          realEstateAccount: true,
        },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toEqual(mockAccounts);
    });
  });

  describe('deleteAccount', () => {
    it('should throw NotFoundException when account not found', async () => {
      mockPrismaService.account.findUnique.mockResolvedValue(null);

      await expect(service.deleteAccount('user-123', 'account-1')).rejects.toThrow(NotFoundException);
      await expect(service.deleteAccount('user-123', 'account-1')).rejects.toThrow('Account not found to delete');
    });

    it('should delete manual account via transaction', async () => {
      mockPrismaService.account.findUnique.mockResolvedValue({
        id: 'account-1',
        connectionType: AccountConnectionType.MANUAL,
      } as any);

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            findMany: jest.fn().mockResolvedValue([]),
            delete: jest.fn().mockResolvedValue({}),
          },
          plaidItem: {
            deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
          },
        };
        return await callback(tx);
      });

      const result = await service.deleteAccount('user-123', 'account-1');

      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ message: 'Account deleted successfully' });
    });

    it('should delete plaidItem when deleting the last plaid account', async () => {
      mockPrismaService.account.findUnique.mockResolvedValue({
        id: 'account-1',
        connectionType: AccountConnectionType.PLAID,
      } as any);

      let deleteManyCalled = false;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            findMany: jest.fn().mockResolvedValue([{ id: 'only-plaid' }]),
            delete: jest.fn().mockResolvedValue({}),
          },
          plaidItem: {
            deleteMany: jest.fn().mockImplementation(() => {
              deleteManyCalled = true;
              return Promise.resolve({ count: 1 });
            }),
          },
        };
        return await callback(tx);
      });

      await service.deleteAccount('user-123', 'account-1');

      expect(deleteManyCalled).toBe(true);
    });

    it('should NOT delete plaidItem when multiple plaid accounts exist', async () => {
      mockPrismaService.account.findUnique.mockResolvedValue({
        id: 'account-1',
        connectionType: AccountConnectionType.PLAID,
      } as any);

      let deleteManyCalled = false;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            findMany: jest.fn().mockResolvedValue([{ id: 'plaid-1' }, { id: 'plaid-2' }]),
            delete: jest.fn().mockResolvedValue({}),
          },
          plaidItem: {
            deleteMany: jest.fn().mockImplementation(() => {
              deleteManyCalled = true;
              return Promise.resolve({ count: 1 });
            }),
          },
        };
        return await callback(tx);
      });

      await service.deleteAccount('user-123', 'account-1');

      expect(deleteManyCalled).toBe(false);
    });
  });

  describe('getAccountById', () => {
    it('should return account by id', async () => {
      const mockAccount = { id: 'account-1' };
      mockPrismaService.account.findUnique.mockResolvedValue(mockAccount);

      const result = await service.getAccountById('user-123', 'account-1');

      expect(result).toEqual(mockAccount);
      expect(mockPrismaService.account.findUnique).toHaveBeenCalledWith({
        where: { id: 'account-1', userId: 'user-123' },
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
    });

    it('should throw NotFoundException when account is not found', async () => {
      mockPrismaService.account.findUnique.mockResolvedValue(null);

      await expect(service.getAccountById('user-123', 'account-1')).rejects.toThrow(NotFoundException);
      await expect(service.getAccountById('user-123', 'account-1')).rejects.toThrow('Account not found');
    });
  });

  describe('evaluateAllAccountsHealth', () => {
    it('should evaluate health for each account and swallow evaluation errors', async () => {
      mockPrismaService.account.findMany.mockResolvedValue([{ id: 'a1' }, { id: 'a2' }] as any);

      const evalSpy = jest
        .spyOn(service, 'evaluateAccountHealth')
        .mockResolvedValueOnce({ message: 'ok' } as any)
        .mockRejectedValueOnce(new Error('boom'));

      const result = await service.evaluateAllAccountsHealth('user-123');

      expect(evalSpy).toHaveBeenCalledTimes(2);
      expect(result).toEqual({ message: 'All accounts health evaluated successfully' });
    });
  });

  describe('evaluateAccountHealth', () => {
    it('should return undefined when account cannot be resolved', async () => {
      const result = await service.evaluateAccountHealth({ ownerUserId: 'u1' } as any);
      expect(result).toBeUndefined();
    });

    it('should fetch account by id when account not provided', async () => {
      const getSpy = jest.spyOn(service, 'getAccountById').mockResolvedValue({ id: 'acc-1', userId: 'u1' } as any);
      mockAccountHealthService.assessAccountHealth.mockResolvedValue([{ riskLevel: RiskLevel.NONE }]);
      mockPrismaService.alert.findMany.mockResolvedValueOnce([] as any);
      mockPrismaService.alert.findMany.mockResolvedValueOnce([] as any);
      mockPrismaService.$transaction.mockImplementation(
        async (callback: any) => await callback({ alert: { create: jest.fn(), delete: jest.fn() } })
      );
      mockPrismaService.alert.findMany.mockResolvedValueOnce([] as any);
      mockPrismaService.account.update.mockResolvedValue({} as any);

      await service.evaluateAccountHealth({ ownerUserId: 'u1', accountId: 'acc-1' } as any);

      expect(getSpy).toHaveBeenCalledWith('u1', 'acc-1');
    });

    it('should create/delete alerts based on health results and then update account health status', async () => {
      const fullAccount = { id: 'acc-1', userId: 'u1' } as any;

      mockAccountHealthService.assessAccountHealth.mockResolvedValue([
        { riskLevel: RiskLevel.HIGH, title: 'A', description: 'D', isAppLevel: false },
        { riskLevel: RiskLevel.HIGH, isAppLevel: false },
        { riskLevel: RiskLevel.MEDIUM, title: 'B', description: 'E', isAppLevel: true },
      ]);

      mockPrismaService.alert.findMany.mockResolvedValueOnce([
        { id: 'old-acc-alert', riskLevel: RiskLevel.LOW, title: 'X', description: 'Y' },
      ] as any);
      mockPrismaService.alert.findMany.mockResolvedValueOnce([
        { id: 'old-app-alert', riskLevel: RiskLevel.LOW, title: 'X2', description: 'Y2' },
      ] as any);

      const txAlertCreate = jest.fn().mockResolvedValue({});
      const txAlertDelete = jest.fn().mockResolvedValue({});
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = { alert: { create: txAlertCreate, delete: txAlertDelete } };
        return await callback(tx);
      });

      mockPrismaService.alert.findMany.mockResolvedValueOnce([] as any);
      mockPrismaService.account.update.mockResolvedValue({} as any);

      const result = await service.evaluateAccountHealth({ ownerUserId: 'u1', account: fullAccount } as any);

      expect(result).toEqual({ message: 'Account health evaluated successfully' });
      expect(txAlertCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ userId: 'u1', alertType: AlertType.ACCOUNT, isResolved: false }),
        })
      );
      expect(txAlertDelete).toHaveBeenCalledWith(expect.objectContaining({ where: { id: expect.any(String) } }));
    });

    it('should catch and return undefined on unexpected errors', async () => {
      mockAccountHealthService.assessAccountHealth.mockRejectedValue(new Error('fail'));
      const result = await service.evaluateAccountHealth({
        ownerUserId: 'u1',
        account: { id: 'a1', userId: 'u1' } as any,
      } as any);
      expect(result).toBeUndefined();
    });
  });

  describe('updateAccountHealthStatus', () => {
    it('should set UNHEALTHY when high alerts exist', async () => {
      mockPrismaService.alert.findMany.mockResolvedValue([{ riskLevel: RiskLevel.HIGH, isResolved: false }] as any);
      mockPrismaService.account.update.mockResolvedValue({} as any);

      await service.updateAccountHealthStatus('acc-1');

      expect(mockPrismaService.account.update).toHaveBeenCalledWith({
        where: { id: 'acc-1' },
        data: { healthStatus: AccountHealthStatus.UNHEALTHY },
      });
    });

    it('should set NEEDS_ATTENTION for medium/low thresholds', async () => {
      mockPrismaService.alert.findMany.mockResolvedValue([
        { riskLevel: RiskLevel.MEDIUM, isResolved: false },
        { riskLevel: RiskLevel.LOW, isResolved: false },
        { riskLevel: RiskLevel.LOW, isResolved: false },
      ] as any);
      mockPrismaService.account.update.mockResolvedValue({} as any);

      await service.updateAccountHealthStatus('acc-1');

      expect(mockPrismaService.account.update).toHaveBeenCalledWith({
        where: { id: 'acc-1' },
        data: { healthStatus: AccountHealthStatus.NEEDS_ATTENTION },
      });
    });

    it('should default to HEALTHY when only resolved or no alerts exist', async () => {
      mockPrismaService.alert.findMany.mockResolvedValue([{ riskLevel: RiskLevel.HIGH, isResolved: true }] as any);
      mockPrismaService.account.update.mockResolvedValue({} as any);

      await service.updateAccountHealthStatus('acc-1');

      expect(mockPrismaService.account.update).toHaveBeenCalledWith({
        where: { id: 'acc-1' },
        data: { healthStatus: AccountHealthStatus.HEALTHY },
      });
    });
  });
});
