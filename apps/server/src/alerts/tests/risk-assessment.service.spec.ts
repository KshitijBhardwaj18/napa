import { Test, TestingModule } from '@nestjs/testing';
import { TransactionRiskAssessmentService } from '../services/risk-assessment.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { HighRiskHelper } from '../helpers/high-risk.helper';
import { MediumRiskHelper } from '../helpers/medium-risk.helper';
import { LowRiskHelper } from '../helpers/low-risk.helper';
import { RiskLevel } from '@repo/db';

describe('TransactionRiskAssessmentService', () => {
  let service: TransactionRiskAssessmentService;
  let prismaService: jest.Mocked<PrismaService>;
  let highRiskHelper: jest.Mocked<HighRiskHelper>;
  let mediumRiskHelper: jest.Mocked<MediumRiskHelper>;
  let lowRiskHelper: jest.Mocked<LowRiskHelper>;

  const mockPrismaService = {
    transaction: {
      findMany: jest.fn(),
    },
  };

  const mockHighRiskHelper = {
    evaluateLargeDebitTransaction: jest.fn(),
    evaluateHighFrequencyMerchantPayments: jest.fn(),
    evaluateMultipleWireTransferToSameAccount: jest.fn(),
    evaluateDuplicateMerchantPayment: jest.fn(),
    evaluateActivityAfterInactivity: jest.fn(),
    evaluateHighFrequencyActivity: jest.fn(),
    evaluateGeographicAnomaly: jest.fn(),
    evaluateInternationalWireTransfer: jest.fn(),
    evaluateMultipleOverdrafts: jest.fn(),
    evaluateLargeCashWithdrawal: jest.fn(),
    evaluateLargeEwalletPayment: jest.fn(),
    evaluateRetirementWithdrawal: jest.fn(),
    evaluateUncategorizedTransaction: jest.fn(),
  };

  const mockMediumRiskHelper = {
    evaluateMerchantPaymentAnomaly: jest.fn(),
    evaluateCategoryPaymentAnomaly: jest.fn(),
    evaluateCategoryPatternDeviation: jest.fn(),
    evaluateUnusualTransactionTime: jest.fn(),
    evaluateNewCategoryExpenditure: jest.fn(),
    evaluateExcessiveFees: jest.fn(),
    evaluateMonthlyOverdraft: jest.fn(),
    evaluateGamblingTransaction: jest.fn(),
  };

  const mockLowRiskHelper = {
    evaluateNewPayeePayment: jest.fn(),
    evaluateNewSubscriptionDetection: jest.fn(),
    evaluateSubscriptionIncrease: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionRiskAssessmentService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: HighRiskHelper,
          useValue: mockHighRiskHelper,
        },
        {
          provide: MediumRiskHelper,
          useValue: mockMediumRiskHelper,
        },
        {
          provide: LowRiskHelper,
          useValue: mockLowRiskHelper,
        },
      ],
    }).compile();

    service = module.get<TransactionRiskAssessmentService>(TransactionRiskAssessmentService);
    prismaService = module.get(PrismaService);
    highRiskHelper = module.get(HighRiskHelper);
    mediumRiskHelper = module.get(MediumRiskHelper);
    lowRiskHelper = module.get(LowRiskHelper);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const setAllRules = (value: boolean) => {
    const allFns = [
      ...Object.values(mockHighRiskHelper),
      ...Object.values(mockMediumRiskHelper),
      ...Object.values(mockLowRiskHelper),
    ] as jest.Mock[];
    allFns.forEach((fn) => fn.mockReturnValue(value));
  };

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize with dependencies injected', () => {
    expect(service).toBeInstanceOf(TransactionRiskAssessmentService);
    expect((service as any).prisma).toBe(mockPrismaService);
    expect((service as any).highRiskHelper).toBe(mockHighRiskHelper);
    expect((service as any).mediumRiskHelper).toBe(mockMediumRiskHelper);
    expect((service as any).lowRiskHelper).toBe(mockLowRiskHelper);
  });

  describe('assessTransactionRisk', () => {
    it('should skip assessment for credit/zero transactions', async () => {
      const result = await service.assessTransactionRisk({
        id: 'tx-0',
        userId: 'u1',
        accountId: 'acc-1',
        amount: 0,
        date: new Date(),
        datetime: null,
      } as any);

      expect(result).toEqual([{ riskLevel: RiskLevel.NONE }]);
      expect(mockPrismaService.transaction.findMany).not.toHaveBeenCalled();
    });

    it('should return results for matched rules, ignore rule errors, and compute stats', async () => {
      setAllRules(false);

      highRiskHelper.evaluateLargeDebitTransaction.mockReturnValue(true);
      lowRiskHelper.evaluateSubscriptionIncrease.mockReturnValue(true);
      mediumRiskHelper.evaluateMerchantPaymentAnomaly.mockImplementation(() => {
        throw new Error('rule-failed');
      });

      const now = new Date('2025-01-15T12:00:00.000Z');
      const currentTx = {
        id: 'tx-current',
        userId: 'u1',
        accountId: 'acc-1',
        amount: 123,
        merchantName: 'M1',
        category: 'Food',
        date: now,
        datetime: null,
      } as any;

      const historical = [
        {
          id: 'tx-h1',
          userId: 'u1',
          accountId: 'acc-1',
          amount: 10,
          merchantName: 'M1',
          category: 'Food',
          date: new Date('2024-12-10T00:00:00.000Z'),
          datetime: null,
          account: { id: 'acc-1' },
        },
        {
          id: 'tx-h2',
          userId: 'u1',
          accountId: 'acc-1',
          amount: 20,
          merchantName: 'M1',
          category: 'Food',
          date: new Date('2024-12-20T00:00:00.000Z'),
          datetime: null,
          account: { id: 'acc-1' },
        },
        {
          id: 'tx-h3',
          userId: 'u1',
          accountId: 'acc-1',
          amount: 5,
          merchantName: null,
          category: null,
          date: new Date('2024-11-01T00:00:00.000Z'),
          datetime: new Date('2024-11-01T10:00:00.000Z'),
          account: { id: 'acc-1' },
        },
        {
          id: 'tx-h4',
          userId: 'u1',
          accountId: 'acc-1',
          amount: 15,
          merchantName: 'M1',
          category: 'Food',
          date: new Date('2024-12-05T00:00:00.000Z'),
          datetime: null,
          account: { id: 'acc-1' },
        },
      ];

      mockPrismaService.transaction.findMany.mockResolvedValue(historical as any);

      const result = await service.assessTransactionRisk(currentTx);

      expect(mockPrismaService.transaction.findMany).toHaveBeenCalledTimes(1);

      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ riskLevel: RiskLevel.HIGH }),
          expect.objectContaining({ riskLevel: RiskLevel.LOW }),
        ])
      );
    });

    it('should return fallback when no rules match', async () => {
      setAllRules(false);
      mockPrismaService.transaction.findMany.mockResolvedValue([] as any);

      const result = await service.assessTransactionRisk({
        id: 'tx-none',
        userId: 'u1',
        accountId: 'acc-1',
        amount: 10,
        merchantName: 'M1',
        category: 'Food',
        date: new Date('2025-01-01T00:00:00.000Z'),
        datetime: null,
      } as any);

      expect(result).toEqual([{ riskLevel: RiskLevel.NONE }]);
    });

    it('should return fallback when context building fails', async () => {
      setAllRules(false);
      mockPrismaService.transaction.findMany.mockRejectedValue(new Error('db-failed'));

      const result = await service.assessTransactionRisk({
        id: 'tx-error',
        userId: 'u1',
        accountId: 'acc-1',
        amount: 10,
        merchantName: 'M1',
        category: 'Food',
        date: new Date('2025-01-01T00:00:00.000Z'),
        datetime: null,
      } as any);

      expect(result).toEqual([{ riskLevel: RiskLevel.NONE }]);
    });
  });
});
