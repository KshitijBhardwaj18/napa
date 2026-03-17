import { Test, TestingModule } from '@nestjs/testing';
import { NetWorthTrendService } from '../services/networth-trend.service';
import { DashboardHelperService } from '../services/dashboard-helper.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { PeriodGranularity, PeriodQueryDto } from '../dto/period-query.dto';
import { AccountType } from '@repo/db';
import { snapshotTrendMonthlySql, snapshotTrendWeeklySql } from '../sql/snapshot-trend.sql';

describe('NetWorthTrendService', () => {
  let service: NetWorthTrendService;
  let dashboardHelperService: jest.Mocked<DashboardHelperService>;
  let prismaService: jest.Mocked<PrismaService>;

  const mockDashboardHelperService = {
    convertToDateRange: jest.fn(),
    listMonthKeysInRange: jest.fn(),
    listWeekKeysInRange: jest.fn(),
    toMonthKey: jest.fn(),
    toWeekKey: jest.fn(),
    round: jest.fn((val) => Math.round((val + Number.EPSILON) * 100) / 100),
  };

  const mockPrismaService = {
    $queryRaw: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NetWorthTrendService,
        {
          provide: DashboardHelperService,
          useValue: mockDashboardHelperService,
        },
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<NetWorthTrendService>(NetWorthTrendService);
    dashboardHelperService = module.get(DashboardHelperService);
    prismaService = module.get(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize with dependencies injected', () => {
    expect(service).toBeInstanceOf(NetWorthTrendService);
    expect((service as any).dashboardHelperService).toBe(mockDashboardHelperService);
    expect((service as any).prisma).toBe(mockPrismaService);
  });

  describe('getNetWorthTrend', () => {
    const ownerUserId = 'user-id';
    const fromDate = new Date('2024-01-01T00:00:00.000Z');
    const toDate = new Date('2024-01-31T23:59:59.999Z');

    beforeEach(() => {
      mockDashboardHelperService.convertToDateRange.mockReturnValue({
        fromDate,
        toDate,
      });
    });

    it('should return empty trend when no snapshots for month granularity', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(mockDashboardHelperService.convertToDateRange).toHaveBeenCalledWith('2024-01-01', '2024-01-31');
      expect(mockPrismaService.$queryRaw).toHaveBeenCalledWith(
        snapshotTrendMonthlySql(fromDate.toISOString(), toDate.toISOString(), ownerUserId)
      );
      expect(result).toEqual({
        trend: [
          {
            bucket: '2024-01',
            assets: null,
            liabilities: null,
            netWorth: null,
          },
        ],
      });
    });

    it('should calculate net worth trend for month granularity with assets and liabilities', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      const rows = [
        {
          month: new Date('2024-01-15'),
          account_id: 'account-1',
          type: AccountType.BANK,
          value: 1000,
        },
        {
          month: new Date('2024-01-15'),
          account_id: 'account-2',
          type: AccountType.LIABILITY,
          value: 500,
        },
      ];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockDashboardHelperService.toMonthKey.mockReturnValue('2024-01');
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(result.trend).toEqual([
        {
          bucket: '2024-01',
          assets: 1000,
          liabilities: 500,
          netWorth: 500,
        },
      ]);
    });

    it('should handle all asset types correctly', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      const rows = [
        { month: new Date('2024-01-15'), account_id: '1', type: AccountType.BANK, value: 100 },
        { month: new Date('2024-01-15'), account_id: '2', type: AccountType.INVESTMENT, value: 200 },
        { month: new Date('2024-01-15'), account_id: '3', type: AccountType.INVESTMENT_PRETAX, value: 300 },
        { month: new Date('2024-01-15'), account_id: '4', type: AccountType.REAL_ESTATE, value: 400 },
        { month: new Date('2024-01-15'), account_id: '5', type: AccountType.INSURANCE, value: 500 },
      ];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockDashboardHelperService.toMonthKey.mockReturnValue('2024-01');
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(result.trend[0].assets).toBe(1500);
      expect(result.trend[0].liabilities).toBe(0);
    });

    it('should handle liability type correctly', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      const rows = [{ month: new Date('2024-01-15'), account_id: '1', type: AccountType.LIABILITY, value: 1000 }];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockDashboardHelperService.toMonthKey.mockReturnValue('2024-01');
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(result.trend[0].assets).toBe(0);
      expect(result.trend[0].liabilities).toBe(1000);
      expect(result.trend[0].netWorth).toBe(-1000);
    });

    it('should use week granularity when specified', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.WEEK,
      };

      mockDashboardHelperService.listWeekKeysInRange.mockReturnValue(['2024-01-01']);
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(mockDashboardHelperService.listWeekKeysInRange).toHaveBeenCalledWith(fromDate, toDate);
      expect(mockPrismaService.$queryRaw).toHaveBeenCalledWith(
        snapshotTrendWeeklySql(fromDate.toISOString(), toDate.toISOString(), ownerUserId)
      );
    });

    it('should default to month granularity when not specified', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
      };

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(mockDashboardHelperService.listMonthKeysInRange).toHaveBeenCalled();
      expect(mockDashboardHelperService.listWeekKeysInRange).not.toHaveBeenCalled();
    });

    it('should handle rows with missing date fields', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      const rows = [
        {
          month: null,
          account_id: 'account-1',
          type: AccountType.BANK,
          value: 1000,
        },
      ];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(result.trend[0].assets).toBe(null);
      expect(result.trend[0].liabilities).toBe(null);
      expect(result.trend[0].netWorth).toBe(null);
    });

    it('should handle week granularity with date field', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.WEEK,
      };

      const rows = [
        {
          week: new Date('2024-01-15'),
          account_id: 'account-1',
          type: AccountType.BANK,
          value: 1000,
        },
      ];

      mockDashboardHelperService.listWeekKeysInRange.mockReturnValue(['2024-01-15']);
      mockDashboardHelperService.toWeekKey.mockReturnValue('2024-01-15');
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(result.trend[0].assets).toBe(1000);
    });

    it('should handle multiple months with different values', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-02-29',
        granularity: PeriodGranularity.MONTH,
      };

      const rows = [
        { month: new Date('2024-01-15'), account_id: '1', type: AccountType.BANK, value: 1000 },
        { month: new Date('2024-02-15'), account_id: '1', type: AccountType.BANK, value: 1500 },
        { month: new Date('2024-02-15'), account_id: '2', type: AccountType.LIABILITY, value: 200 },
      ];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01', '2024-02']);
      mockDashboardHelperService.toMonthKey.mockImplementation((date: Date) => {
        const month = date.getMonth() + 1;
        const year = date.getFullYear();
        return `${year}-${String(month).padStart(2, '0')}`;
      });
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(result.trend.length).toBe(2);
      expect(result.trend[0].bucket).toBe('2024-01');
      expect(result.trend[0].assets).toBe(1000);
      expect(result.trend[1].bucket).toBe('2024-02');
      expect(result.trend[1].assets).toBe(1500);
      expect(result.trend[1].liabilities).toBe(200);
    });

    it('should use round helper for all numeric values', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      const rows = [
        { month: new Date('2024-01-15'), account_id: '1', type: AccountType.BANK, value: 1000.123 },
        { month: new Date('2024-01-15'), account_id: '2', type: AccountType.LIABILITY, value: 500.456 },
      ];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockDashboardHelperService.toMonthKey.mockReturnValue('2024-01');
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(mockDashboardHelperService.round).toHaveBeenCalled();
    });

    it('should handle empty bucket keys', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue([]);
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await service.getNetWorthTrend(ownerUserId, queryDto);

      expect(result.trend).toEqual([]);
    });
  });
});
