import { Test, TestingModule } from '@nestjs/testing';
import { AccountHealthService } from '../services/account-health.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { HighRiskHelper } from '../helpers/high-risk.helper';
import { MediumRiskHelper } from '../helpers/medium-risk.helper';
import { LowRiskHelper } from '../helpers/low-risk.helper';
import { RiskLevel } from '@repo/db';

describe('AccountHealthService', () => {
  let service: AccountHealthService;
  let prismaService: jest.Mocked<PrismaService>;
  let highRiskHelper: jest.Mocked<HighRiskHelper>;
  let mediumRiskHelper: jest.Mocked<MediumRiskHelper>;
  let lowRiskHelper: jest.Mocked<LowRiskHelper>;

  const mockPrismaService = {};

  const mockHighRiskHelper = {
    evaluateBelowMinimumBalance: jest.fn(),
    evaluateCreditCardPaymentOverdue: jest.fn(),
    evaluateHighCreditUtilization: jest.fn(),
  };

  const mockMediumRiskHelper = {
    evaluateNearMinimumBalance: jest.fn(),
    evaluateHighInterestRate: jest.fn(),
    evaluateLowInterestRateForSavingsAccount: jest.fn(),
    evaluateLowInterestRateForCD: jest.fn(),
    evaluateMinimumPaymentsOnly: jest.fn(),
    evaluateNegativeMonthlyCashflow: jest.fn(),
    evaluateInsufficientEmergencyFund: jest.fn(),
    evaluateHighDebtLevel: jest.fn(),
    evaluateSpikeInDiscretionarySpending: jest.fn(),
  };

  const mockLowRiskHelper = {
    evaluateCreditCardPaymentDueInLessThan3Days: jest.fn(),
    evaluateVariableRateIncrease: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccountHealthService,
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

    service = module.get<AccountHealthService>(AccountHealthService);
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
    allFns.forEach((fn) => fn.mockResolvedValue(value));
  };

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize with dependencies injected', () => {
    expect(service).toBeInstanceOf(AccountHealthService);
    expect((service as any).prisma).toBe(mockPrismaService);
    expect((service as any).highRiskHelper).toBe(mockHighRiskHelper);
    expect((service as any).mediumRiskHelper).toBe(mockMediumRiskHelper);
    expect((service as any).lowRiskHelper).toBe(mockLowRiskHelper);
  });

  describe('assessAccountHealth', () => {
    it('should return results for matched rules and ignore rule errors', async () => {
      setAllRules(false);

      highRiskHelper.evaluateBelowMinimumBalance.mockReturnValue(true);
      mediumRiskHelper.evaluateHighDebtLevel.mockResolvedValue(true);
      lowRiskHelper.evaluateVariableRateIncrease.mockReturnValue(true);

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
      mediumRiskHelper.evaluateNegativeMonthlyCashflow.mockRejectedValue(new Error('rule-failed'));

      const updatedAccount = { id: 'acc-1' } as any;
      const previousAccount = { id: 'acc-1-prev' } as any;

      const result = await service.assessAccountHealth(updatedAccount, previousAccount);

      consoleSpy.mockRestore();

      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ riskLevel: RiskLevel.HIGH }),
          expect.objectContaining({ riskLevel: RiskLevel.MEDIUM }),
          expect.objectContaining({ riskLevel: RiskLevel.LOW }),
        ])
      );
    });

    it('should return fallback when no rules match', async () => {
      setAllRules(false);

      const result = await service.assessAccountHealth({ id: 'acc-1' } as any);

      expect(result).toEqual([{ riskLevel: RiskLevel.NONE }]);
    });

    it('should return fallback when rules building fails', async () => {
      setAllRules(false);
      (service as any).buildAccountHealthRules = jest.fn(() => {
        throw new Error('build-failed');
      });

      const result = await service.assessAccountHealth({ id: 'acc-1' } as any);

      expect(result).toEqual([{ riskLevel: RiskLevel.NONE }]);
    });
  });

  it('should have prisma injected even if unused', () => {
    expect(prismaService).toBeDefined();
  });
});
