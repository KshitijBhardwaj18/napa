import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { InvestmentService } from '../services/investment.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { HelperService } from '../services/helper.service';
import { AccountsService } from '../services/accounts.service';
import { AccountType } from '@repo/db';

describe('InvestmentService', () => {
  let service: InvestmentService;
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
        InvestmentService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: HelperService, useValue: mockHelperService },
        { provide: AccountsService, useValue: mockAccountsService },
      ],
    }).compile();

    service = module.get<InvestmentService>(InvestmentService);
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

  describe('createInvestmentAccount', () => {
    it('should create investment account and evaluate health', async () => {
      const ownerUserId = 'u1';
      const dto: any = { subtype: 'SECURITIES', accountName: 'Brokerage' };

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.INVESTMENT, subtype: 'SECURITIES' }),
          },
          investmentAccount: { create: jest.fn().mockResolvedValue({ accountId: 'acc-1' }) },
        };
        return await callback(tx);
      });

      mockHelperService.updateAccountCompleteness.mockResolvedValue({ percentage: 100 });
      mockAccountsService.evaluateAccountHealth.mockResolvedValue(undefined);

      const result = await service.createInvestmentAccount(dto, ownerUserId);

      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(mockHelperService.updateAccountCompleteness).toHaveBeenCalledTimes(1);
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({ ownerUserId, accountId: 'acc-1' });
      expect(result).toEqual({ accountId: 'acc-1' });
    });
  });

  describe('updateInvestmentAccount', () => {
    it('should throw NotFoundException when account not found', async () => {
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(null) },
          investmentAccount: { update: jest.fn() },
        };
        return await callback(tx);
      });

      await expect(service.updateInvestmentAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when account is not investment', async () => {
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.BANK }) },
          investmentAccount: { update: jest.fn() },
        };
        return await callback(tx);
      });

      await expect(service.updateInvestmentAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(BadRequestException);
    });

    it('should update investment account and evaluate health with previousAccount', async () => {
      const ownerUserId = 'u1';
      const accountId = 'acc-1';
      const oldAccount = { id: accountId, type: AccountType.INVESTMENT, subtype: 'SECURITIES', investmentAccount: {} };

      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(oldAccount) },
          investmentAccount: { update: jest.fn().mockResolvedValue({ accountId }) },
        };
        return await callback(tx);
      });

      mockHelperService.updateAccountCompleteness.mockResolvedValue({ percentage: 80 });
      mockAccountsService.evaluateAccountHealth.mockResolvedValue(undefined);

      const result = await service.updateInvestmentAccount({ accountName: 'Updated' } as any, ownerUserId, accountId);

      expect(result).toEqual({ accountId });
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({
        ownerUserId,
        accountId,
        previousAccount: oldAccount,
      });
    });
  });
});
