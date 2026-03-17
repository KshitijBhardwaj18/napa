import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { HelperService } from '../services/helper.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AccountType, OwnershipType } from '@repo/db';

describe('HelperService', () => {
  let service: HelperService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    bankAccount: { upsert: jest.fn(), findUnique: jest.fn() },
    investmentAccount: { upsert: jest.fn(), findUnique: jest.fn() },
    investmentPreTaxAccount: { upsert: jest.fn(), findUnique: jest.fn() },
    liabilityAccount: { upsert: jest.fn(), findUnique: jest.fn() },
    lifeInsuranceAccount: { upsert: jest.fn(), findUnique: jest.fn() },
    realEstateAccount: { findUnique: jest.fn() },
    account: { update: jest.fn(), findUnique: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HelperService, { provide: PrismaService, useValue: mockPrismaService }],
    }).compile();

    service = module.get<HelperService>(HelperService);
    prismaService = module.get(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize with prisma injected', () => {
    expect(service).toBeInstanceOf(HelperService);
    expect((service as any).prisma).toBe(mockPrismaService);
  });

  describe('upsertPlaidAccountBasedOnType', () => {
    const plaidItem = { institutionName: 'Bank', id: 'pi-1' } as any;
    const rawPlaidAccount = { name: 'A', balances: { current: 123 }, mask: '0000' } as any;

    it('should upsert bank account', async () => {
      mockPrismaService.bankAccount.upsert.mockResolvedValue({ id: 'b1' } as any);

      const result = await service.upsertPlaidAccountBasedOnType({
        accountId: 'acc-1',
        rawPlaidAccount,
        type: AccountType.BANK,
        plaidItem,
      });

      expect(mockPrismaService.bankAccount.upsert).toHaveBeenCalled();
      expect(result).toEqual({ id: 'b1' });
    });

    it('should upsert investment account', async () => {
      mockPrismaService.investmentAccount.upsert.mockResolvedValue({ id: 'i1' } as any);

      const result = await service.upsertPlaidAccountBasedOnType({
        accountId: 'acc-1',
        rawPlaidAccount,
        type: AccountType.INVESTMENT,
        plaidItem,
      });

      expect(mockPrismaService.investmentAccount.upsert).toHaveBeenCalled();
      expect(result).toEqual({ id: 'i1' });
    });

    it('should upsert investment pre-tax account', async () => {
      mockPrismaService.investmentPreTaxAccount.upsert.mockResolvedValue({ id: 'ip1' } as any);

      const result = await service.upsertPlaidAccountBasedOnType({
        accountId: 'acc-1',
        rawPlaidAccount,
        type: AccountType.INVESTMENT_PRETAX,
        plaidItem,
      });

      expect(mockPrismaService.investmentPreTaxAccount.upsert).toHaveBeenCalled();
      expect(result).toEqual({ id: 'ip1' });
    });

    it('should upsert liability account', async () => {
      mockPrismaService.liabilityAccount.upsert.mockResolvedValue({ id: 'l1' } as any);

      const result = await service.upsertPlaidAccountBasedOnType({
        accountId: 'acc-1',
        rawPlaidAccount,
        type: AccountType.LIABILITY,
        plaidItem,
      });

      expect(mockPrismaService.liabilityAccount.upsert).toHaveBeenCalled();
      expect(result).toEqual({ id: 'l1' });
    });

    it('should upsert insurance account', async () => {
      mockPrismaService.lifeInsuranceAccount.upsert.mockResolvedValue({ id: 'ins1' } as any);

      const result = await service.upsertPlaidAccountBasedOnType({
        accountId: 'acc-1',
        rawPlaidAccount,
        type: AccountType.INSURANCE,
        plaidItem,
      });

      expect(mockPrismaService.lifeInsuranceAccount.upsert).toHaveBeenCalled();
      expect(result).toEqual({ id: 'ins1' });
    });

    it('should return undefined for unsupported types', async () => {
      const result = await service.upsertPlaidAccountBasedOnType({
        accountId: 'acc-1',
        rawPlaidAccount,
        type: AccountType.REAL_ESTATE,
        plaidItem,
      });

      expect(result).toBeUndefined();
    });
  });

  describe('getTypeAndSubtypeFromPlaidAccount', () => {
    const cases: Array<{ input: any; expected: { type: AccountType; subtype: any } }> = [
      { input: { type: 'depository', subtype: 'checking' }, expected: { type: AccountType.BANK, subtype: 'CHECKING' } },
      { input: { type: 'depository', subtype: 'savings' }, expected: { type: AccountType.BANK, subtype: 'SAVINGS' } },
      {
        input: { type: 'depository', subtype: 'money market' },
        expected: { type: AccountType.BANK, subtype: 'MONEY_MARKET' },
      },
      { input: { type: 'depository', subtype: 'cd' }, expected: { type: AccountType.BANK, subtype: 'CD' } },
      { input: { type: 'depository', subtype: 'unknown' }, expected: { type: AccountType.BANK, subtype: 'CHECKING' } },

      {
        input: { type: 'credit', subtype: 'mortgage' },
        expected: { type: AccountType.LIABILITY, subtype: 'CREDIT_CARD' },
      },
      { input: { type: 'loan', subtype: 'home' }, expected: { type: AccountType.LIABILITY, subtype: 'MORTGAGE' } },
      {
        input: { type: 'credit', subtype: 'credit card' },
        expected: { type: AccountType.LIABILITY, subtype: 'CREDIT_CARD' },
      },
      { input: { type: 'loan', subtype: 'other' }, expected: { type: AccountType.LIABILITY, subtype: 'LOAN' } },
      {
        input: { type: 'loan', subtype: 'personal' },
        expected: { type: AccountType.LIABILITY, subtype: 'LOAN' },
      },
      {
        input: { type: 'loan', subtype: 'student' },
        expected: { type: AccountType.LIABILITY, subtype: 'LOAN' },
      },
      {
        input: { type: 'investment', subtype: 'roth ira' },
        expected: { type: AccountType.INVESTMENT_PRETAX, subtype: 'ROTH_IRA' },
      },
      {
        input: { type: 'investment', subtype: 'sep' },
        expected: { type: AccountType.INVESTMENT_PRETAX, subtype: 'SEP_IRA' },
      },
      {
        input: { type: 'investment', subtype: 'simple' },
        expected: { type: AccountType.INVESTMENT_PRETAX, subtype: 'SIMPLE_IRA' },
      },
      {
        input: { type: 'investment', subtype: '401k' },
        expected: { type: AccountType.INVESTMENT_PRETAX, subtype: 'K_401' },
      },
      {
        input: { type: 'investment', subtype: '403b' },
        expected: { type: AccountType.INVESTMENT_PRETAX, subtype: 'B_403' },
      },
      {
        input: { type: 'investment', subtype: 'ira' },
        expected: { type: AccountType.INVESTMENT_PRETAX, subtype: 'TRADITIONAL_IRA' },
      },
      {
        input: { type: 'investment', subtype: '457' },
        expected: { type: AccountType.INVESTMENT_PRETAX, subtype: 'B_457' },
      },
      {
        input: { type: 'investment', subtype: 'crypto' },
        expected: { type: AccountType.INVESTMENT, subtype: 'CRYPTO' },
      },
      {
        input: { type: 'investment', subtype: 'life insurance' },
        expected: { type: AccountType.INSURANCE, subtype: 'TERM_LIFE' },
      },
      {
        input: { type: 'investment', subtype: 'brokerage' },
        expected: { type: AccountType.INVESTMENT, subtype: 'SECURITIES' },
      },

      { input: { type: 'other', subtype: null }, expected: { type: AccountType.OTHER, subtype: 'OTHER' } },
    ];

    it.each(cases)('should map $input.type/$input.subtype', ({ input, expected }) => {
      const result = service.getTypeAndSubtypeFromPlaidAccount({
        type: input.type,
        subtype: input.subtype,
      } as any);

      expect(result.type).toBe(expected.type);
      expect(result.subtype).toBe(expected.subtype);
    });
  });

  describe('updateAccountCompleteness', () => {
    it('should return early when no rule exists', async () => {
      const result = await service.updateAccountCompleteness({
        accountId: 'acc-1',
        type: AccountType.BANK,
        subtype: 'NOT_A_REAL_SUBTYPE' as any,
        accountData: { accountName: 'x' },
        tx: prismaService as any,
      });

      expect(result).toBeUndefined();
      expect(mockPrismaService.account.update).not.toHaveBeenCalled();
    });

    it('should return early when accountData is falsy', async () => {
      const result = await service.updateAccountCompleteness({
        accountId: 'acc-1',
        type: AccountType.BANK,
        subtype: 'CHECKING' as any,
        accountData: null,
        tx: prismaService as any,
      });

      expect(result).toBeUndefined();
      expect(mockPrismaService.account.update).not.toHaveBeenCalled();
    });

    it('should calculate and persist completeness percentage', async () => {
      mockPrismaService.account.update.mockResolvedValue({} as any);

      const data = {
        accountName: 'Checking',
        institutionName: 'Bank',
        accountNumber: '0000',
        currentBalance: 100,
        institutionRoutingNumber: '111',
        accountHolderName: 'A',
        ownershipType: OwnershipType.INDIVIDUAL,
      } as any;

      const result = await service.updateAccountCompleteness({
        accountId: 'acc-1',
        type: AccountType.BANK,
        subtype: 'CHECKING' as any,
        accountData: data,
        tx: prismaService as any,
      });

      expect(result).toBeDefined();
      expect(mockPrismaService.account.update).toHaveBeenCalledWith({
        where: { id: 'acc-1', type: AccountType.BANK, subtype: 'CHECKING' as any },
        data: { completenessPercentage: expect.any(Number) },
      });
    });
  });

  describe('calculateCompleteness', () => {
    it('should include conditional required fields when condition matches', () => {
      const data = {
        ownershipType: OwnershipType.JOINT,
        accountName: 'x',
        institutionName: 'y',
        accountNumber: 'z',
        currentBalance: 1,
        institutionRoutingNumber: 'r',
        accountHolderName: 'a',
        jointAccountHolderName: '',
      } as any;

      const rule = {
        required: ['accountName'] as const,
        conditional: [
          {
            when: (d: any) => d.ownershipType === OwnershipType.JOINT,
            required: ['jointAccountHolderName'] as const,
          },
        ],
      };

      const result = service.calculateCompleteness(data, rule as any);

      expect(result.missingFields).toEqual(expect.arrayContaining(['jointAccountHolderName']));
    });

    it('should treat empty arrays as unfilled and non-empty arrays as filled', () => {
      const data = { tags: [], beneficiaries: ['x'] } as any;
      const rule = {
        required: ['tags', 'beneficiaries'] as const,
      };

      const result = service.calculateCompleteness(data, rule as any);

      expect(result.missingFields).toEqual(expect.arrayContaining(['tags']));
      expect(result.filledFields).toEqual(expect.arrayContaining(['beneficiaries']));
    });

    it('should return 0% when rule has no fields (total=0)', () => {
      const data = {} as any;
      const rule = { required: [] as const };

      const result = service.calculateCompleteness(data, rule as any);

      expect(result.totalFields).toBe(0);
      expect(result.percentage).toBe(0);
    });
  });

  describe('fetchAndReturnFullAccountBasedOnType', () => {
    it('should return bank account with bankAccount relation', async () => {
      mockPrismaService.bankAccount.findUnique.mockResolvedValue({ id: 'ba-1' } as any);

      const result = await service.fetchAndReturnFullAccountBasedOnType({ id: 'acc-1', type: AccountType.BANK } as any);

      expect(result).toEqual(expect.objectContaining({ id: 'acc-1', bankAccount: { id: 'ba-1' } }));
    });

    it('should return investment account with investmentAccount relation', async () => {
      mockPrismaService.investmentAccount.findUnique.mockResolvedValue({ id: 'ia-1' } as any);

      const result = await service.fetchAndReturnFullAccountBasedOnType({
        id: 'acc-1',
        type: AccountType.INVESTMENT,
      } as any);

      expect(result).toEqual(expect.objectContaining({ investmentAccount: { id: 'ia-1' } }));
    });

    it('should return investment pre-tax account with investmentPreTaxAccount relation', async () => {
      mockPrismaService.investmentPreTaxAccount.findUnique.mockResolvedValue({ id: 'ip-1' } as any);

      const result = await service.fetchAndReturnFullAccountBasedOnType({
        id: 'acc-1',
        type: AccountType.INVESTMENT_PRETAX,
      } as any);

      expect(result).toEqual(expect.objectContaining({ investmentPreTaxAccount: { id: 'ip-1' } }));
    });

    it('should return liability account with liabilityAccount relation', async () => {
      mockPrismaService.liabilityAccount.findUnique.mockResolvedValue({ id: 'la-1' } as any);

      const result = await service.fetchAndReturnFullAccountBasedOnType({
        id: 'acc-1',
        type: AccountType.LIABILITY,
      } as any);

      expect(result).toEqual(expect.objectContaining({ liabilityAccount: { id: 'la-1' } }));
    });

    it('should return insurance account with lifeInsuranceAccount relation', async () => {
      mockPrismaService.lifeInsuranceAccount.findUnique.mockResolvedValue({ id: 'li-1' } as any);

      const result = await service.fetchAndReturnFullAccountBasedOnType({
        id: 'acc-1',
        type: AccountType.INSURANCE,
      } as any);

      expect(result).toEqual(expect.objectContaining({ lifeInsuranceAccount: { id: 'li-1' } }));
    });

    it('should return real estate account with realEstateAccount relation', async () => {
      mockPrismaService.realEstateAccount.findUnique.mockResolvedValue({ id: 're-1' } as any);

      const result = await service.fetchAndReturnFullAccountBasedOnType({
        id: 'acc-1',
        type: AccountType.REAL_ESTATE,
      } as any);

      expect(result).toEqual(expect.objectContaining({ realEstateAccount: { id: 're-1' } }));
    });

    it('should return other account with otherAccount relation', async () => {
      mockPrismaService.account.findUnique.mockResolvedValue({ id: 'acc-1', type: AccountType.OTHER } as any);

      const result = await service.fetchAndReturnFullAccountBasedOnType({
        id: 'acc-1',
        type: AccountType.OTHER,
      } as any);

      expect(result).toEqual(expect.objectContaining({ otherAccount: { id: 'acc-1', type: AccountType.OTHER } }));
    });

    it('should throw for unknown account type', async () => {
      await expect(service.fetchAndReturnFullAccountBasedOnType({ id: 'acc-1', type: 'NOPE' } as any)).rejects.toThrow(
        NotFoundException
      );
    });
  });
});
