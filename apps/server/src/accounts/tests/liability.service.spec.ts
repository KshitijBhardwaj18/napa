import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { LiabilityService } from '../services/liability.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { HelperService } from '../services/helper.service';
import { AccountsService } from '../services/accounts.service';
import { AccountType } from '@repo/db';

describe('LiabilityService', () => {
  let service: LiabilityService;
  let prismaService: jest.Mocked<PrismaService>;
  let helperService: jest.Mocked<HelperService>;
  let accountsService: jest.Mocked<AccountsService>;

  const mockPrismaService = {
    $transaction: jest.fn(),
  };

  const mockHelperService = {
    updateAccountCompleteness: jest.fn() as unknown as jest.Mock,
  };

  const mockAccountsService = {
    evaluateAccountHealth: jest.fn() as unknown as jest.Mock,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LiabilityService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: HelperService, useValue: mockHelperService },
        { provide: AccountsService, useValue: mockAccountsService },
      ],
    }).compile();

    service = module.get<LiabilityService>(LiabilityService);
    prismaService = module.get(PrismaService);
    helperService = module.get(HelperService);
    accountsService = module.get(AccountsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createLiabilityAccount', () => {
    it('should create liability account and evaluate health (with optional dates)', async () => {
      const ownerUserId = 'u1';
      const dto: any = {
        subtype: 'CREDIT_CARD',
        accountName: 'Card',
        expirationDate: '2026-01-01',
        nextPaymentDueDate: '2025-02-01',
      };

      let createdData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.LIABILITY, subtype: 'CREDIT_CARD' }),
          },
          liabilityAccount: {
            create: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              createdData = data;
              return Promise.resolve({ accountId: 'acc-1' });
            }),
          },
        };
        return await callback(tx);
      });

      mockHelperService.updateAccountCompleteness.mockResolvedValue({ percentage: 100 });
      mockAccountsService.evaluateAccountHealth.mockResolvedValue(undefined);

      const result = await service.createLiabilityAccount(dto, ownerUserId);

      expect(createdData.expirationDate).toBeInstanceOf(Date);
      expect(createdData.nextPaymentDueDate).toBeInstanceOf(Date);
      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(mockHelperService.updateAccountCompleteness).toHaveBeenCalledTimes(1);
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({ ownerUserId, accountId: 'acc-1' });
      expect(result).toEqual({ accountId: 'acc-1' });
    });

    it('should allow optional dates to be absent', async () => {
      const ownerUserId = 'u1';
      const dto: any = { subtype: 'CREDIT_CARD', accountName: 'Card', expirationDate: null, nextPaymentDueDate: null };

      let createdData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.LIABILITY, subtype: 'CREDIT_CARD' }),
          },
          liabilityAccount: {
            create: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              createdData = data;
              return Promise.resolve({ accountId: 'acc-1' });
            }),
          },
        };
        return await callback(tx);
      });

      await service.createLiabilityAccount(dto, ownerUserId);

      expect(createdData.expirationDate).toBeUndefined();
      expect(createdData.nextPaymentDueDate).toBeUndefined();
    });
  });

  describe('updateLiabilityAccount', () => {
    it('should throw NotFoundException when account not found', async () => {
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(null) },
          liabilityAccount: { update: jest.fn() },
        };
        return await callback(tx);
      });

      await expect(service.updateLiabilityAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when account is not liability', async () => {
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.BANK }) },
          liabilityAccount: { update: jest.fn() },
        };
        return await callback(tx);
      });

      await expect(service.updateLiabilityAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(BadRequestException);
    });

    it('should update liability account and evaluate health with previousAccount', async () => {
      const ownerUserId = 'u1';
      const accountId = 'acc-1';
      const oldAccount = { id: accountId, type: AccountType.LIABILITY, subtype: 'CREDIT_CARD', liabilityAccount: {} };

      let updatedData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(oldAccount) },
          liabilityAccount: {
            update: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              updatedData = data;
              return Promise.resolve({ accountId });
            }),
          },
        };
        return await callback(tx);
      });

      mockHelperService.updateAccountCompleteness.mockResolvedValue({ percentage: 80 });
      mockAccountsService.evaluateAccountHealth.mockResolvedValue(undefined);

      const result = await service.updateLiabilityAccount(
        { expirationDate: '2026-01-01', nextPaymentDueDate: '2025-02-01' } as any,
        ownerUserId,
        accountId
      );

      expect(updatedData.expirationDate).toBeInstanceOf(Date);
      expect(updatedData.nextPaymentDueDate).toBeInstanceOf(Date);
      expect(result).toEqual({ accountId });
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({
        ownerUserId,
        accountId,
        previousAccount: oldAccount,
      });
    });

    it('should allow optional update dates to be absent', async () => {
      const ownerUserId = 'u1';
      const accountId = 'acc-1';
      const oldAccount = { id: accountId, type: AccountType.LIABILITY, subtype: 'CREDIT_CARD', liabilityAccount: {} };

      let updatedData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(oldAccount) },
          liabilityAccount: {
            update: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              updatedData = data;
              return Promise.resolve({ accountId });
            }),
          },
        };
        return await callback(tx);
      });

      await service.updateLiabilityAccount({} as any, ownerUserId, accountId);

      expect(updatedData.expirationDate).toBeUndefined();
      expect(updatedData.nextPaymentDueDate).toBeUndefined();
    });
  });
});
