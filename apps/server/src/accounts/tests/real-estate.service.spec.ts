import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RealEstateService } from '../services/real-estate.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { HelperService } from '../services/helper.service';
import { AccountsService } from '../services/accounts.service';
import { AccountType } from '@repo/db';

describe('RealEstateService', () => {
  let service: RealEstateService;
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
        RealEstateService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: HelperService, useValue: mockHelperService },
        { provide: AccountsService, useValue: mockAccountsService },
      ],
    }).compile();

    service = module.get<RealEstateService>(RealEstateService);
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

  describe('createRealEstateAccount', () => {
    it('should create real estate account and evaluate health (with optional dates)', async () => {
      const ownerUserId = 'u1';
      const dto: any = {
        subtype: 'PRIMARY_RESIDENCE',
        address: '123 Main',
        purchaseDate: '2020-01-01',
        lastAppraisalDate: '2024-01-01',
        leaseStartDate: '2024-02-01',
        leaseEndDate: '2025-02-01',
      };

      let createdData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest
              .fn()
              .mockResolvedValue({ id: 'acc-1', type: AccountType.REAL_ESTATE, subtype: 'PRIMARY_RESIDENCE' }),
          },
          realEstateAccount: {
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

      const result = await service.createRealEstateAccount(dto, ownerUserId);

      expect(createdData.purchaseDate).toBeInstanceOf(Date);
      expect(createdData.lastAppraisalDate).toBeInstanceOf(Date);
      expect(createdData.leaseStartDate).toBeInstanceOf(Date);
      expect(createdData.leaseEndDate).toBeInstanceOf(Date);
      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(mockHelperService.updateAccountCompleteness).toHaveBeenCalledTimes(1);
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({ ownerUserId, accountId: 'acc-1' });
      expect(result).toEqual({ accountId: 'acc-1' });
    });

    it('should allow optional dates to be absent', async () => {
      const ownerUserId = 'u1';
      const dto: any = {
        subtype: 'PRIMARY_RESIDENCE',
        address: '123 Main',
        purchaseDate: '2020-01-01',
        lastAppraisalDate: null,
        leaseStartDate: null,
        leaseEndDate: null,
      };

      let createdData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: {
            create: jest
              .fn()
              .mockResolvedValue({ id: 'acc-1', type: AccountType.REAL_ESTATE, subtype: 'PRIMARY_RESIDENCE' }),
          },
          realEstateAccount: {
            create: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              createdData = data;
              return Promise.resolve({ accountId: 'acc-1' });
            }),
          },
        };
        return await callback(tx);
      });

      await service.createRealEstateAccount(dto, ownerUserId);

      expect(createdData.lastAppraisalDate).toBeUndefined();
      expect(createdData.leaseStartDate).toBeUndefined();
      expect(createdData.leaseEndDate).toBeUndefined();
    });
  });

  describe('updateRealEstateAccount', () => {
    it('should throw NotFoundException when account not found', async () => {
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(null) },
          realEstateAccount: { update: jest.fn() },
        };
        return await callback(tx);
      });

      await expect(service.updateRealEstateAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when account is not real estate', async () => {
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue({ id: 'acc-1', type: AccountType.BANK }) },
          realEstateAccount: { update: jest.fn() },
        };
        return await callback(tx);
      });

      await expect(service.updateRealEstateAccount({} as any, 'u1', 'acc-1')).rejects.toThrow(BadRequestException);
    });

    it('should update real estate account and evaluate health with previousAccount', async () => {
      const ownerUserId = 'u1';
      const accountId = 'acc-1';
      const oldAccount = { id: accountId, type: AccountType.REAL_ESTATE, subtype: 'PRIMARY_RESIDENCE' };

      let updatedData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(oldAccount) },
          realEstateAccount: {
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

      const result = await service.updateRealEstateAccount(
        { purchaseDate: '2020-01-01', leaseEndDate: '2025-02-01' } as any,
        ownerUserId,
        accountId
      );

      expect(updatedData.purchaseDate).toBeInstanceOf(Date);
      expect(updatedData.leaseEndDate).toBeInstanceOf(Date);
      expect(result).toEqual({ accountId });
      expect(mockAccountsService.evaluateAccountHealth).toHaveBeenCalledWith({
        ownerUserId,
        accountId,
        previousAccount: oldAccount,
      });
    });

    it('should update with lastAppraisalDate and leaseStartDate when provided', async () => {
      const ownerUserId = 'u1';
      const accountId = 'acc-1';
      const oldAccount = { id: accountId, type: AccountType.REAL_ESTATE, subtype: 'PRIMARY_RESIDENCE' };

      let updatedData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(oldAccount) },
          realEstateAccount: {
            update: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              updatedData = data;
              return Promise.resolve({ accountId });
            }),
          },
        };
        return await callback(tx);
      });

      await service.updateRealEstateAccount(
        { lastAppraisalDate: '2024-01-01', leaseStartDate: '2024-02-01' } as any,
        ownerUserId,
        accountId
      );

      expect(updatedData.lastAppraisalDate).toBeInstanceOf(Date);
      expect(updatedData.leaseStartDate).toBeInstanceOf(Date);
      expect(updatedData.purchaseDate).toBeUndefined();
      expect(updatedData.leaseEndDate).toBeUndefined();
    });

    it('should allow optional update dates to be absent', async () => {
      const ownerUserId = 'u1';
      const accountId = 'acc-1';
      const oldAccount = { id: accountId, type: AccountType.REAL_ESTATE, subtype: 'PRIMARY_RESIDENCE' };

      let updatedData: any;
      mockPrismaService.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          account: { findUnique: jest.fn().mockResolvedValue(oldAccount) },
          realEstateAccount: {
            update: jest.fn().mockImplementation(({ data }: { data: unknown }) => {
              updatedData = data;
              return Promise.resolve({ accountId });
            }),
          },
        };
        return await callback(tx);
      });

      await service.updateRealEstateAccount({} as any, ownerUserId, accountId);

      expect(updatedData.purchaseDate).toBeUndefined();
      expect(updatedData.lastAppraisalDate).toBeUndefined();
      expect(updatedData.leaseStartDate).toBeUndefined();
      expect(updatedData.leaseEndDate).toBeUndefined();
    });
  });
});
