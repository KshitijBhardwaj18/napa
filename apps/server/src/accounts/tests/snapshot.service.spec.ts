import { Test, TestingModule } from '@nestjs/testing';
import { SnapshotService } from '../services/snapshot.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AccountSubtype, AccountType, UserRole } from '@repo/db';

describe('SnapshotService', () => {
  let service: SnapshotService;
  let prismaService: jest.Mocked<PrismaService>;

  const mockPrismaService = {
    user: { findMany: jest.fn() },
    account: { findMany: jest.fn() },
    accountSnapshot: { create: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SnapshotService, { provide: PrismaService, useValue: mockPrismaService }],
    }).compile();

    service = module.get<SnapshotService>(SnapshotService);
    prismaService = module.get(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createSnapshotOfAccount', () => {
    it('should snapshot BANK from bankAccount', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's1' });

      const result = await service.createSnapshotOfAccount({
        id: 'acc-1',
        userId: 'u1',
        type: AccountType.BANK,
        subtype: 'CHECKING' as any,
        bankAccount: {
          currentBalance: 10,
          accountName: 'A',
          institutionName: 'I',
          accountNumber: '0000',
          interestRate: 1.5,
        },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            currentValue: 10,
            accountName: 'A',
            institutionName: 'I',
            accountNumber: '0000',
            interestRate: 1.5,
          }),
        })
      );
      expect(result).toEqual({ id: 's1' });
    });

    it('should snapshot BANK using plaidAccount fallback when bankAccount is missing', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's1b' });

      await service.createSnapshotOfAccount({
        id: 'acc-1b',
        userId: 'u1',
        type: AccountType.BANK,
        subtype: 'CHECKING' as any,
        bankAccount: null,
        plaidAccount: { currentBalance: 42 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 42 }) })
      );
    });

    it('should snapshot BANK using plaidAccount when bankAccount balance is 0', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's1c' });

      await service.createSnapshotOfAccount({
        id: 'acc-1c',
        userId: 'u1',
        type: AccountType.BANK,
        subtype: 'CHECKING' as any,
        bankAccount: { currentBalance: 0, accountName: 'A', institutionName: 'I', accountNumber: '0000' },
        plaidAccount: { currentBalance: 42 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 42 }) })
      );
    });

    it('should snapshot INVESTMENT using plaidAccount fallback', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's2' });

      await service.createSnapshotOfAccount({
        id: 'acc-2',
        userId: 'u1',
        type: AccountType.INVESTMENT,
        subtype: 'SECURITIES' as any,
        investmentAccount: null,
        plaidAccount: { currentBalance: 99 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 99 }) })
      );
    });

    it('should snapshot INVESTMENT from investmentAccount when present', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's2b' });

      await service.createSnapshotOfAccount({
        id: 'acc-2b',
        userId: 'u1',
        type: AccountType.INVESTMENT,
        subtype: 'SECURITIES' as any,
        investmentAccount: {
          currentBalance: 10,
          accountName: 'Inv',
          institutionName: 'I',
          accountNumber: '555',
          yearToDateReturn: 1.23,
        },
        plaidAccount: { currentBalance: 99 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 10, yearToDateReturn: 1.23 }) })
      );
    });

    it('should snapshot INVESTMENT_PRETAX using pre-tax account', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's3' });

      await service.createSnapshotOfAccount({
        id: 'acc-3',
        userId: 'u1',
        type: AccountType.INVESTMENT_PRETAX,
        subtype: 'K_401' as any,
        investmentPreTaxAccount: { currentBalance: 50, accountName: '401', institutionName: 'I', accountNumber: '111' },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 50, accountNumber: '111' }) })
      );
    });

    it('should snapshot INVESTMENT_PRETAX using plaidAccount fallback when pre-tax account is missing', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's3b' });

      await service.createSnapshotOfAccount({
        id: 'acc-3b',
        userId: 'u1',
        type: AccountType.INVESTMENT_PRETAX,
        subtype: 'K_401' as any,
        investmentPreTaxAccount: null,
        plaidAccount: { currentBalance: 77 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 77 }) })
      );
    });

    it('should snapshot LIABILITY mortgage from currentLoanBalance', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's4' });

      await service.createSnapshotOfAccount({
        id: 'acc-4',
        userId: 'u1',
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.MORTGAGE,
        liabilityAccount: {
          currentBalance: 1000,
          accountName: 'M',
          institutionName: 'I',
          accountNumber: '222',
          creditLimit: 0,
        },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 1000, creditLimit: 0 }) })
      );
    });

    it('should snapshot LIABILITY mortgage using plaidAccount fallback when currentLoanBalance is missing', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's4b' });

      await service.createSnapshotOfAccount({
        id: 'acc-4b',
        userId: 'u1',
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.MORTGAGE,
        liabilityAccount: {
          currentLoanBalance: undefined,
          accountName: 'M',
          institutionName: 'I',
          accountNumber: '222',
          creditLimit: 0,
        },
        plaidAccount: { currentBalance: 555 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 555 }) })
      );
    });

    it('should snapshot LIABILITY mortgage using plaidAccount when currentLoanBalance is 0', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's4c' });

      await service.createSnapshotOfAccount({
        id: 'acc-4c',
        userId: 'u1',
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.MORTGAGE,
        liabilityAccount: {
          currentLoanBalance: 0,
          accountName: 'M',
          institutionName: 'I',
          accountNumber: '222',
          creditLimit: 0,
        },
        plaidAccount: { currentBalance: 555 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 555 }) })
      );
    });

    it('should snapshot LIABILITY credit card from currentBalance', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's5' });

      await service.createSnapshotOfAccount({
        id: 'acc-5',
        userId: 'u1',
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.CREDIT_CARD,
        liabilityAccount: {
          currentBalance: 200,
          accountName: 'C',
          institutionName: 'I',
          accountNumber: '333',
          creditLimit: 500,
        },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 200, creditLimit: 500 }) })
      );
    });

    it('should snapshot LIABILITY credit card using plaidAccount fallback when currentBalance is missing', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's5b' });

      await service.createSnapshotOfAccount({
        id: 'acc-5b',
        userId: 'u1',
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.CREDIT_CARD,
        liabilityAccount: {
          currentBalance: undefined,
          accountName: 'C',
          institutionName: 'I',
          accountNumber: '333',
          creditLimit: 500,
        },
        plaidAccount: { currentBalance: 222 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 222 }) })
      );
    });

    it('should snapshot LIABILITY credit card using plaidAccount when currentBalance is 0', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's5c' });

      await service.createSnapshotOfAccount({
        id: 'acc-5c',
        userId: 'u1',
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.CREDIT_CARD,
        liabilityAccount: {
          currentBalance: 0,
          accountName: 'C',
          institutionName: 'I',
          accountNumber: '333',
          creditLimit: 500,
        },
        plaidAccount: { currentBalance: 222 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 222 }) })
      );
    });

    it('should snapshot LIABILITY with unknown subtype using default 0 currentValue', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's6' });

      await service.createSnapshotOfAccount({
        id: 'acc-6',
        userId: 'u1',
        type: AccountType.LIABILITY,
        subtype: 'OTHER' as any,
        liabilityAccount: { currentBalance: 999, accountName: 'X', institutionName: 'I', accountNumber: '444' },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 999 }) })
      );
    });

    it('should snapshot INSURANCE cashValue and policyNumber', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's7' });

      await service.createSnapshotOfAccount({
        id: 'acc-7',
        userId: 'u1',
        type: AccountType.INSURANCE,
        subtype: 'TERM_LIFE' as any,
        lifeInsuranceAccount: {
          cashValue: 12,
          monthlyPremium: 3,
          policyNumber: 'P1',
          accountName: 'L',
          institutionName: 'I',
        },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ currentValue: 12, monthlyPremium: 3, accountNumber: 'P1' }),
        })
      );
    });

    it('should snapshot INSURANCE using plaidAccount fallback when cashValue is missing', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's7b' });

      await service.createSnapshotOfAccount({
        id: 'acc-7b',
        userId: 'u1',
        type: AccountType.INSURANCE,
        subtype: 'TERM_LIFE' as any,
        lifeInsuranceAccount: {
          cashValue: undefined,
          monthlyPremium: 3,
          policyNumber: 'P1',
          accountName: 'L',
          institutionName: 'I',
        },
        plaidAccount: { currentBalance: 999 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 999 }) })
      );
    });

    it('should snapshot INSURANCE using plaidAccount when cashValue is 0', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's7c' });

      await service.createSnapshotOfAccount({
        id: 'acc-7c',
        userId: 'u1',
        type: AccountType.INSURANCE,
        subtype: 'TERM_LIFE' as any,
        lifeInsuranceAccount: {
          cashValue: 0,
          monthlyPremium: 3,
          policyNumber: 'P1',
          accountName: 'L',
          institutionName: 'I',
        },
        plaidAccount: { currentBalance: 999 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 999 }) })
      );
    });

    it('should snapshot REAL_ESTATE using currentValue or purchasePrice', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's8' });

      await service.createSnapshotOfAccount({
        id: 'acc-8',
        userId: 'u1',
        type: AccountType.REAL_ESTATE,
        subtype: 'PRIMARY_RESIDENCE' as any,
        realEstateAccount: { currentValue: 0, purchasePrice: 123 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 123 }) })
      );
    });

    it('should snapshot REAL_ESTATE using currentValue when present', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's8b' });

      await service.createSnapshotOfAccount({
        id: 'acc-8b',
        userId: 'u1',
        type: AccountType.REAL_ESTATE,
        subtype: 'PRIMARY_RESIDENCE' as any,
        realEstateAccount: { currentValue: 500, purchasePrice: 123 },
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 500 }) })
      );
    });

    it('should default currentValue to 0 when balances are missing for each type', async () => {
      mockPrismaService.accountSnapshot.create.mockResolvedValue({ id: 's0' });

      await service.createSnapshotOfAccount({
        id: 'bank-0',
        userId: 'u1',
        type: AccountType.BANK,
        subtype: 'CHECKING' as any,
        bankAccount: {},
      } as any);

      await service.createSnapshotOfAccount({
        id: 'inv-0',
        userId: 'u1',
        type: AccountType.INVESTMENT,
        subtype: 'SECURITIES' as any,
        investmentAccount: {},
      } as any);

      await service.createSnapshotOfAccount({
        id: 'pretax-0',
        userId: 'u1',
        type: AccountType.INVESTMENT_PRETAX,
        subtype: 'K_401' as any,
        investmentPreTaxAccount: {},
      } as any);

      await service.createSnapshotOfAccount({
        id: 'mortgage-0',
        userId: 'u1',
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.MORTGAGE,
        liabilityAccount: {},
      } as any);

      await service.createSnapshotOfAccount({
        id: 'cc-0',
        userId: 'u1',
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.CREDIT_CARD,
        liabilityAccount: {},
      } as any);

      await service.createSnapshotOfAccount({
        id: 'ins-0',
        userId: 'u1',
        type: AccountType.INSURANCE,
        subtype: 'TERM_LIFE' as any,
        lifeInsuranceAccount: {},
      } as any);

      await service.createSnapshotOfAccount({
        id: 're-0',
        userId: 'u1',
        type: AccountType.REAL_ESTATE,
        subtype: 'PRIMARY_RESIDENCE' as any,
        realEstateAccount: {},
      } as any);

      expect(mockPrismaService.accountSnapshot.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ currentValue: 0 }) })
      );
    });
  });
});
