import { Test, TestingModule } from '@nestjs/testing';
import { DashboardHelperService } from '../services/dashboard-helper.service';

describe('DashboardHelperService', () => {
  let service: DashboardHelperService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DashboardHelperService],
    }).compile();

    service = module.get<DashboardHelperService>(DashboardHelperService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize without dependencies', () => {
    expect(service).toBeInstanceOf(DashboardHelperService);
  });

  describe('convertToDateRange', () => {
    it('should convert date strings to date range with start and end of day', () => {
      const fromDateStr = '2024-01-15';
      const toDateStr = '2024-01-20';

      const result = service.convertToDateRange(fromDateStr, toDateStr);

      expect(result.fromDate).toBeInstanceOf(Date);
      expect(result.toDate).toBeInstanceOf(Date);
      expect(result.fromDate.getHours()).toBe(0);
      expect(result.fromDate.getMinutes()).toBe(0);
      expect(result.fromDate.getSeconds()).toBe(0);
      expect(result.toDate.getHours()).toBe(23);
      expect(result.toDate.getMinutes()).toBe(59);
      expect(result.toDate.getSeconds()).toBe(59);
    });
  });

  describe('startOfDay', () => {
    it('should return start of day (00:00:00.000)', () => {
      const date = new Date('2024-01-15T14:30:45.123Z');
      const result = service.startOfDay(date);

      expect(result.getHours()).toBe(0);
      expect(result.getMinutes()).toBe(0);
      expect(result.getSeconds()).toBe(0);
      expect(result.getMilliseconds()).toBe(0);
      expect(result).not.toBe(date);
    });
  });

  describe('endOfDay', () => {
    it('should return end of day (23:59:59.999)', () => {
      const date = new Date('2024-01-15T14:30:45.123Z');
      const result = service.endOfDay(date);

      expect(result.getHours()).toBe(23);
      expect(result.getMinutes()).toBe(59);
      expect(result.getSeconds()).toBe(59);
      expect(result.getMilliseconds()).toBe(999);
      expect(result).not.toBe(date);
    });
  });

  describe('toMonthKey', () => {
    it('should convert date to month key format YYYY-MM', () => {
      const date = new Date('2024-01-15');
      const result = service.toMonthKey(date);

      expect(result).toBe('2024-01');
    });

    it('should pad single digit months with zero', () => {
      const date = new Date('2024-09-15');
      const result = service.toMonthKey(date);

      expect(result).toBe('2024-09');
    });

    it('should handle December correctly', () => {
      const date = new Date('2024-12-15');
      const result = service.toMonthKey(date);

      expect(result).toBe('2024-12');
    });
  });

  describe('listMonthKeysInRange', () => {
    it('should list month keys for single month', () => {
      const from = new Date('2024-01-15');
      const to = new Date('2024-01-20');

      const result = service.listMonthKeysInRange(from, to);

      expect(result).toEqual(['2024-01']);
    });

    it('should list month keys for multiple months', () => {
      const from = new Date('2024-01-15');
      const to = new Date('2024-03-20');

      const result = service.listMonthKeysInRange(from, to);

      expect(result).toEqual(['2024-01', '2024-02', '2024-03']);
    });

    it('should list month keys across year boundary', () => {
      const from = new Date('2023-11-15');
      const to = new Date('2024-02-20');

      const result = service.listMonthKeysInRange(from, to);

      expect(result).toEqual(['2023-11', '2023-12', '2024-01', '2024-02']);
    });
  });

  describe('startOfWeek', () => {
    it('should return Monday for a Monday', () => {
      const monday = new Date('2024-01-15');
      const result = service.startOfWeek(monday);

      expect(result.getDay()).toBe(1);
    });

    it('should return Monday for a Sunday', () => {
      const sunday = new Date('2024-01-14');
      const result = service.startOfWeek(sunday);

      expect(result.getDay()).toBe(1);
    });

    it('should return Monday for a Wednesday', () => {
      const wednesday = new Date('2024-01-17');
      const result = service.startOfWeek(wednesday);

      expect(result.getDay()).toBe(1);
    });

    it('should return Monday for a Saturday', () => {
      const saturday = new Date('2024-01-13');
      const result = service.startOfWeek(saturday);

      expect(result.getDay()).toBe(1);
    });
  });

  describe('toWeekKey', () => {
    it('should convert date to week key format YYYY-MM-DD (Monday of week)', () => {
      const monday = new Date('2024-01-15');
      const result = service.toWeekKey(monday);

      expect(result).toBe('2024-01-15');
    });

    it('should use Monday of week for any day in week', () => {
      const wednesday = new Date('2024-01-17');
      const result = service.toWeekKey(wednesday);

      expect(result).toBe('2024-01-15');
    });
  });

  describe('listWeekKeysInRange', () => {
    it('should list week keys for single week', () => {
      const from = new Date('2024-01-15');
      const to = new Date('2024-01-17');

      const result = service.listWeekKeysInRange(from, to);

      expect(result).toEqual(['2024-01-15']);
    });

    it('should list week keys for multiple weeks', () => {
      const from = new Date('2024-01-15');
      const to = new Date('2024-01-29');

      const result = service.listWeekKeysInRange(from, to);

      expect(result.length).toBeGreaterThan(1);
      expect(result[0]).toBe('2024-01-15');
    });
  });

  describe('round', () => {
    it('should round to 2 decimal places', () => {
      expect(service.round(1.234)).toBe(1.23);
      expect(service.round(1.235)).toBe(1.24);
      expect(service.round(1.236)).toBe(1.24);
    });

    it('should handle floating point precision issues', () => {
      expect(service.round(0.1 + 0.2)).toBe(0.3);
    });

    it('should round integers correctly', () => {
      expect(service.round(5)).toBe(5);
      expect(service.round(10)).toBe(10);
    });

    it('should round negative numbers', () => {
      expect(service.round(-1.234)).toBe(-1.23);
      expect(service.round(-1.235)).toBe(-1.23);
    });

    it('should round zero', () => {
      expect(service.round(0)).toBe(0);
    });
  });
});
