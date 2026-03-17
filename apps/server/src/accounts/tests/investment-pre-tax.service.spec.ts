import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { InvestmentPreTaxService } from '../services/investment-pre-tax.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { HelperService } from '../services/helper.service';
import { AccountsService } from '../services/accounts.service';
import { AccountType } from '@repo/db';

describe('InvestmentPreTaxService', () => {
  let service: InvestmentPreTaxService;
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
        InvestmentPreTaxService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: HelperService, useValue: mockHelperService },
        { provide: AccountsService, useValue: mockAccountsService },
      ],
    }).compile();

    service = module.get<InvestmentPreTaxService>(InvestmentPreTaxService);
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

  describe('createInvestmentPreTaxAccount', () => {
    it('should create pre-tax investment account and evaluate health (with optional dates)', async () => {
      const ownerUserId = 'u1';
      const dto: any = {
        subtype: 'K_401',
        accountName: '401k',
        lastContributionDate: '2025-01-01',
        expectedRetirementDate: '2050-01-01',
        contributionDeadlines: '2025-12-31',
      };

      let createdData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.INVESTMENT_PRETAX, subtype: 'K_401' }),
          },
          investmentPreTaxAccount: {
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

      const result = await service.createInvestmentPreTaxAccount(dto, ownerUserId);

      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(createdData.lastContributionDate).toBeInstanceOf(Date);
      expect(createdData.expectedRetirementDate).toBeInstanceOf(Date);
      expect(createdData.contributionDeadlines).toBeInstanceOf(Date);
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({ ownerUserId, accountId: 'acc-1' });
      expect(result).toEqual({ accountId: 'acc-1' });
    });

    it('should allow optional dates to be absent', async () => {
      const ownerUserId = 'u1';
      const dto: any = {
        subtype: 'K_401',
        accountName: '401k',
        lastContributionDate: null,
        expectedRetirementDate: null,
        contributionDeadlines: null,
      };

      let createdData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.INVESTMENT_PRETAX, subtype: 'K_401' }),
          },
          investmentPreTaxAccount: {
            create: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              createdData = data;
              return Promise.resolve({ accountId: 'acc-1' });
            }),
          },
        };
        return await callback(tx);
      });

      await service.createInvestmentPreTaxAccount(dto, ownerUserId);

      expect(createdData.lastContributionDate).toBeUndefined();
      expect(createdData.expectedRetirementDate).toBeUndefined();
      expect(createdData.contributionDeadlines).toBeUndefined();
    });
  });

  describe('updateInvestmentPreTaxAccount', () => {
    it('should throw NotFoundException when account not found', async () => {
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(null) },
          investmentPreTaxAccount: { update: jest.fn() },
        };
        return await callback(tx);
      });

      await expect(service.updateInvestmentPreTaxAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when account is not investment pre-tax', async () => {
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.BANK }) },
          investmentPreTaxAccount: { update: jest.fn() },
        };
        return await callback(tx);
      });

      await expect(service.updateInvestmentPreTaxAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(
        BadRequestException
      );
    });

    it('should update pre-tax investment account and evaluate health with previousAccount', async () => {
      const ownerUserId = 'u1';
      const accountId = 'acc-1';
      const oldAccount = {
        id: accountId,
        type: AccountType.INVESTMENT_PRETAX,
        subtype: 'K_401',
        investmentPreTaxAccount: {},
      };

      let updatedData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(oldAccount) },
          investmentPreTaxAccount: {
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

      const result = await service.updateInvestmentPreTaxAccount(
        { accountName: 'Updated', lastContributionDate: '2025-01-01' } as any,
        ownerUserId,
        accountId
      );

      expect(updatedData.lastContributionDate).toBeInstanceOf(Date);
      expect(result).toEqual({ accountId });
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({
        ownerUserId,
        accountId,
        previousAccount: oldAccount,
      });
    });

    it('should update and convert expectedRetirementDate and contributionDeadlines when provided', async () => {
      const ownerUserId = 'u1';
      const accountId = 'acc-1';
      const oldAccount = {
        id: accountId,
        type: AccountType.INVESTMENT_PRETAX,
        subtype: 'K_401',
        investmentPreTaxAccount: {},
      };

      let updatedData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(oldAccount) },
          investmentPreTaxAccount: {
            update: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              updatedData = data;
              return Promise.resolve({ accountId });
            }),
          },
        };
        return await callback(tx);
      });

      await service.updateInvestmentPreTaxAccount(
        { expectedRetirementDate: '2050-01-01', contributionDeadlines: '2025-12-31' } as any,
        ownerUserId,
        accountId
      );

      expect(updatedData.expectedRetirementDate).toBeInstanceOf(Date);
      expect(updatedData.contributionDeadlines).toBeInstanceOf(Date);
    });
  });
});
