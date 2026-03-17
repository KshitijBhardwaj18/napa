import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { LifeInsuranceService } from '../services/insurance.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { HelperService } from '../services/helper.service';
import { AccountsService } from '../services/accounts.service';
import { AccountType } from '@repo/db';

describe('LifeInsuranceService', () => {
  let service: LifeInsuranceService;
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
        LifeInsuranceService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: HelperService, useValue: mockHelperService },
        { provide: AccountsService, useValue: mockAccountsService },
      ],
    }).compile();

    service = module.get<LifeInsuranceService>(LifeInsuranceService);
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

  it('should initialize with dependencies injected', () => {
    expect((service as any).prisma).toBe(mockPrismaService);
    expect((service as any).helperService).toBe(mockHelperService);
    expect((service as any).accountsService).toBe(mockAccountsService);
  });

  describe('createLifeInsuranceAccount', () => {
    it('should create life insurance account and evaluate health', async () => {
      const ownerUserId = 'u1';
      const dto: any = {
        subtype: 'TERM_LIFE',
        accountName: 'Policy',
        institutionName: 'Insurer',
        policyNumber: 'P1',
        policyStartDate: '2025-01-01',
        lastPremiumPaymentDate: '2025-01-02',
        policyEndDate: '2026-01-01',
      };

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.INSURANCE, subtype: 'TERM_LIFE' }),
          },
          lifeInsuranceAccount: { create: jest.fn().mockResolvedValue({ accountId: 'acc-1' }) },
        };
        return await callback(tx);
      });

      mockHelperService.updateAccountCompleteness.mockResolvedValue({ percentage: 50 });
      mockAccountsService.evaluateAccountHealth.mockResolvedValue(undefined);

      const result = await service.createLifeInsuranceAccount(dto, ownerUserId);

      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(mockHelperService.updateAccountCompleteness).toHaveBeenCalledTimes(1);
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({ ownerUserId, accountId: 'acc-1' });
      expect(result).toEqual({ accountId: 'acc-1' });
    });

    it('should allow optional dates to be absent', async () => {
      const ownerUserId = 'u1';
      const dto: any = {
        subtype: 'TERM_LIFE',
        accountName: 'Policy',
        institutionName: 'Insurer',
        policyNumber: 'P1',
        policyStartDate: '2025-01-01',
        lastPremiumPaymentDate: null,
        policyEndDate: null,
      };

      let createdData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.INSURANCE, subtype: 'TERM_LIFE' }),
          },
          lifeInsuranceAccount: {
            create: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              createdData = data;
              return Promise.resolve({ accountId: 'acc-1' });
            }),
          },
        };
        return await callback(tx);
      });

      await service.createLifeInsuranceAccount(dto, ownerUserId);

      expect(createdData.lastPremiumPaymentDate).toBeUndefined();
      expect(createdData.policyEndDate).toBeUndefined();
    });
  });

  describe('updateLifeInsuranceAccount', () => {
    it('should throw NotFoundException when account not found', async () => {
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(null) },
          lifeInsuranceAccount: { update: jest.fn() },
        };
        return await callback(tx);
      });

      await expect(service.updateLifeInsuranceAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when account is not insurance', async () => {
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.BANK }) },
          lifeInsuranceAccount: { update: jest.fn() },
        };
        return await callback(tx);
      });

      await expect(service.updateLifeInsuranceAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(BadRequestException);
      await expect(service.updateLifeInsuranceAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(
        'Account is not a insurance account'
      );
    });

    it('should update life insurance account and evaluate health with previousAccount', async () => {
      const ownerUserId = 'u1';
      const accountId = 'acc-1';
      const dto: any = {
        accountName: 'Updated',
        policyStartDate: '2025-01-01',
      };

      const oldAccount = { id: accountId, type: AccountType.INSURANCE, subtype: 'TERM_LIFE', lifeInsuranceAccount: {} };

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(oldAccount) },
          lifeInsuranceAccount: { update: jest.fn().mockResolvedValue({ accountId }) },
        };
        return await callback(tx);
      });

      mockHelperService.updateAccountCompleteness.mockResolvedValue({ percentage: 80 });
      mockAccountsService.evaluateAccountHealth.mockResolvedValue(undefined);

      const result = await service.updateLifeInsuranceAccount(dto, ownerUserId, accountId);

      expect(result).toEqual({ accountId });
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({
        ownerUserId,
        accountId,
        previousAccount: oldAccount,
      });
    });

    it('should update with optional dates (policyStartDate undefined, others provided)', async () => {
      const ownerUserId = 'u1';
      const accountId = 'acc-1';
      const dto: any = {
        accountName: 'Updated',
        lastPremiumPaymentDate: '2025-01-02',
        policyEndDate: '2026-01-01',
      };

      const oldAccount = { id: accountId, type: AccountType.INSURANCE, subtype: 'TERM_LIFE', lifeInsuranceAccount: {} };

      let updateData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(oldAccount) },
          lifeInsuranceAccount: {
            update: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              updateData = data;
              return Promise.resolve({ accountId });
            }),
          },
        };
        return await callback(tx);
      });

      await service.updateLifeInsuranceAccount(dto, ownerUserId, accountId);

      expect(updateData.policyStartDate).toBeUndefined();
      expect(updateData.lastPremiumPaymentDate).toBeInstanceOf(Date);
      expect(updateData.policyEndDate).toBeInstanceOf(Date);
    });
  });
});
