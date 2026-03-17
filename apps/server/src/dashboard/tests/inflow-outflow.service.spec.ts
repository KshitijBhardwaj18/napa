import { Test, TestingModule } from '@nestjs/testing';
import { InflowOutflowService } from '../services/inflow-outflow.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { DashboardHelperService } from '../services/dashboard-helper.service';
import { PeriodGranularity, PeriodQueryDto } from '../dto/period-query.dto';

describe('InflowOutflowService', () => {
  let service: InflowOutflowService;
  let prismaService: jest.Mocked<PrismaService>;
  let dashboardHelperService: jest.Mocked<DashboardHelperService>;

  const mockPrismaService = {
    transaction: {
      findMany: jest.fn(),
    },
  };

  const mockDashboardHelperService = {
    convertToDateRange: jest.fn(),
    listMonthKeysInRange: jest.fn(),
    listWeekKeysInRange: jest.fn(),
    toMonthKey: jest.fn(),
    toWeekKey: jest.fn(),
    round: jest.fn((val) => Math.round((val + Number.EPSILON) * 100) / 100),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InflowOutflowService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: DashboardHelperService,
          useValue: mockDashboardHelperService,
        },
      ],
    }).compile();

    service = module.get<InflowOutflowService>(InflowOutflowService);
    prismaService = module.get(PrismaService);
    dashboardHelperService = module.get(DashboardHelperService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize with dependencies injected', () => {
    expect(service).toBeInstanceOf(InflowOutflowService);
    expect((service as any).prisma).toBe(mockPrismaService);
    expect((service as any).dashboardHelperService).toBe(mockDashboardHelperService);
  });

  describe('getInflowOutflow', () => {
    const ownerUserId = 'user-id';
    const fromDate = new Date('2024-01-01T00:00:00.000Z');
    const toDate = new Date('2024-01-31T23:59:59.999Z');

    beforeEach(() => {
      mockDashboardHelperService.convertToDateRange.mockReturnValue({
        fromDate,
        toDate,
      });
    });

    it('should return empty cashflow and totals when no transactions', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockPrismaService.transaction.findMany.mockResolvedValue([]);

      const result = await service.getInflowOutflow(ownerUserId, queryDto);

      expect(mockDashboardHelperService.convertToDateRange).toHaveBeenCalledWith('2024-01-01', '2024-01-31');
      expect(mockPrismaService.transaction.findMany).toHaveBeenCalledWith({
        where: {
          userId: ownerUserId,
          date: {
            gte: fromDate,
            lte: toDate,
          },
        },
        select: { amount: true, date: true },
        orderBy: { date: 'asc' },
      });
      expect(result).toEqual({
        cashflow: [
          {
            bucket: '2024-01',
            inflow: 0,
            outflow: 0,
          },
        ],
        total: {
          inflow: 0,
          outflow: 0,
          saved: 0,
        },
      });
    });

    it('should calculate inflow and outflow for month granularity', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      const transactions = [
        { amount: 100, date: new Date('2024-01-05') },
        { amount: -50, date: new Date('2024-01-10') },
        { amount: 200, date: new Date('2024-01-15') },
        { amount: -75, date: new Date('2024-01-20') },
      ];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockDashboardHelperService.toMonthKey.mockReturnValue('2024-01');
      mockPrismaService.transaction.findMany.mockResolvedValue(transactions as any);

      const result = await service.getInflowOutflow(ownerUserId, queryDto);

      expect(result.cashflow).toEqual([
        {
          bucket: '2024-01',
          inflow: 125,
          outflow: 300,
        },
      ]);
      expect(result.total).toEqual({
        inflow: 125,
        outflow: 300,
        saved: -175,
      });
    });

    it('should calculate inflow and outflow for week granularity', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.WEEK,
      };

      const transactions = [
        { amount: 100, date: new Date('2024-01-05') },
        { amount: -50, date: new Date('2024-01-10') },
      ];

      mockDashboardHelperService.listWeekKeysInRange.mockReturnValue(['2024-01-01', '2024-01-08']);
      mockDashboardHelperService.toWeekKey.mockReturnValue('2024-01-01');
      mockPrismaService.transaction.findMany.mockResolvedValue(transactions as any);

      const result = await service.getInflowOutflow(ownerUserId, queryDto);

      expect(mockDashboardHelperService.listWeekKeysInRange).toHaveBeenCalledWith(fromDate, toDate);
      expect(mockDashboardHelperService.toWeekKey).toHaveBeenCalled();
      expect(result.cashflow.length).toBe(2);
    });

    it('should default to month granularity when not specified', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
      };

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockPrismaService.transaction.findMany.mockResolvedValue([]);

      await service.getInflowOutflow(ownerUserId, queryDto);

      expect(mockDashboardHelperService.listMonthKeysInRange).toHaveBeenCalled();
      expect(mockDashboardHelperService.listWeekKeysInRange).not.toHaveBeenCalled();
    });

    it('should handle transactions with null amount', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      const transactions = [
        { amount: null, date: new Date('2024-01-05') },
        { amount: 100, date: new Date('2024-01-10') },
      ];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockDashboardHelperService.toMonthKey.mockReturnValue('2024-01');
      mockPrismaService.transaction.findMany.mockResolvedValue(transactions as any);

      const result = await service.getInflowOutflow(ownerUserId, queryDto);

      expect(result.cashflow[0].outflow).toBe(100);
      expect(result.cashflow[0].inflow).toBe(0);
    });

    it('should handle transactions with zero amount', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      const transactions = [
        { amount: 0, date: new Date('2024-01-05') },
        { amount: 100, date: new Date('2024-01-10') },
      ];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockDashboardHelperService.toMonthKey.mockReturnValue('2024-01');
      mockPrismaService.transaction.findMany.mockResolvedValue(transactions as any);

      const result = await service.getInflowOutflow(ownerUserId, queryDto);

      expect(result.cashflow[0].outflow).toBe(100);
      expect(result.cashflow[0].inflow).toBe(0);
    });

    it('should handle transactions outside bucket keys', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      const transactions = [{ amount: 100, date: new Date('2024-01-05') }];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockDashboardHelperService.toMonthKey.mockReturnValue('2024-02');
      mockPrismaService.transaction.findMany.mockResolvedValue(transactions as any);

      const result = await service.getInflowOutflow(ownerUserId, queryDto);

      expect(result.cashflow[0].outflow).toBe(0);
      expect(result.cashflow[0].inflow).toBe(0);
    });

    it('should handle multiple months with transactions', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-02-29',
        granularity: PeriodGranularity.MONTH,
      };

      const transactions = [
        { amount: 100, date: new Date('2024-01-05') },
        { amount: -50, date: new Date('2024-02-10') },
      ];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01', '2024-02']);
      mockDashboardHelperService.toMonthKey.mockReturnValueOnce('2024-01').mockReturnValueOnce('2024-02');
      mockPrismaService.transaction.findMany.mockResolvedValue(transactions as any);

      const result = await service.getInflowOutflow(ownerUserId, queryDto);

      expect(result.cashflow.length).toBe(2);
      expect(result.cashflow[0].bucket).toBe('2024-01');
      expect(result.cashflow[0].outflow).toBe(100);
      expect(result.cashflow[1].bucket).toBe('2024-02');
      expect(result.cashflow[1].inflow).toBe(50);
    });

    it('should use round helper for all numeric values', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      const transactions = [
        { amount: 100.123, date: new Date('2024-01-05') },
        { amount: -50.456, date: new Date('2024-01-10') },
      ];

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01']);
      mockDashboardHelperService.toMonthKey.mockReturnValue('2024-01');
      mockPrismaService.transaction.findMany.mockResolvedValue(transactions as any);

      await service.getInflowOutflow(ownerUserId, queryDto);

      expect(mockDashboardHelperService.round).toHaveBeenCalled();
    });

    it('should handle case where bucketMap entry is missing (defensive programming)', async () => {
      const queryDto: PeriodQueryDto = {
        fromDate: '2024-01-01',
        toDate: '2024-01-31',
        granularity: PeriodGranularity.MONTH,
      };

      mockDashboardHelperService.listMonthKeysInRange.mockReturnValue(['2024-01', '2024-02']);
      mockPrismaService.transaction.findMany.mockResolvedValue([]);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      const originalGet = Map.prototype.get;
      let mapGetCallsForBucket = 0;
      Map.prototype.get = function <K, V>(this: Map<K, V>, key: K): V | undefined {
        if (typeof key === 'string' && (key === '2024-01' || key === '2024-02')) {
          mapGetCallsForBucket++;
          if (mapGetCallsForBucket === 2 && key === '2024-02') {
            return undefined;
          }
        }
        return originalGet.call(this, key);
      };

      const result = await service.getInflowOutflow(ownerUserId, queryDto);

      Map.prototype.get = originalGet;

      expect(result.cashflow.length).toBe(2);
      expect(result.cashflow[0].bucket).toBe('2024-01');
      expect(result.cashflow[1].bucket).toBe('2024-02');
      expect(result.cashflow[1].inflow).toBe(0);
      expect(result.cashflow[1].outflow).toBe(0);
    });
  });
});
