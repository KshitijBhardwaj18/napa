import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AlertsService } from '../services/alerts.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AccountsService } from 'src/accounts/services/accounts.service';
import { HelperService } from 'src/accounts/services';
import { AlertType, RiskLevel } from '@repo/db';
import type { ResolveAlertDto } from '../dto/resolve-alert.dto';

describe('AlertsService', () => {
  let service: AlertsService;
  let prismaService: jest.Mocked<PrismaService>;
  let accountsService: jest.Mocked<AccountsService>;
  let helperService: jest.Mocked<HelperService>;

  const mockPrismaService = {
    alert: {
      findMany: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  const mockAccountsService = {
    updateAccountHealthStatus: jest.fn(),
  };

  const mockHelperService = {
    fetchAndReturnFullAccountBasedOnType: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AlertsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: AccountsService, useValue: mockAccountsService },
        { provide: HelperService, useValue: mockHelperService },
      ],
    }).compile();

    service = module.get<AlertsService>(AlertsService);
    prismaService = module.get(PrismaService);
    accountsService = module.get(AccountsService);
    helperService = module.get(HelperService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAlertsWithFullAccounts', () => {
    it('should handle all account scenarios', async () => {
      mockHelperService.fetchAndReturnFullAccountBasedOnType.mockImplementation((a: unknown) =>
        Promise.resolve({ ...(a as object), full: true })
      );

      const result = await service.getAlertsWithFullAccounts([
        { id: '1', account: { id: 'a1' }, transaction: null } as any,
        { id: '2', account: null, transaction: { id: 't1', account: { id: 'a2' } } } as any,
        { id: '3', account: null, transaction: null } as any,
        { id: '4', account: null, transaction: { account: null } } as any,
      ]);

      expect(result[0].account).toHaveProperty('full', true);
      expect(result[0].transaction).toBeNull();
      expect(result[1].account).toBeNull();
      expect(result[1].transaction!.account).toHaveProperty('full', true);
      expect(result[2].account).toBeNull();
      expect(result[2].transaction).toBeNull();
      expect(result[3].transaction!.account).toBeNull();
    });
  });

  describe('getAlertsMetrics', () => {
    it('should return metrics with resolved count', async () => {
      mockPrismaService.alert.groupBy.mockResolvedValue([{ riskLevel: RiskLevel.HIGH, _count: 2 }] as any);
      mockPrismaService.alert.count.mockResolvedValue(3);

      const result = await service.getAlertsMetrics('u1');

      expect(result.resolvedCount).toBe(3);
      const high = result.metrics.find((m) => m.riskLevel === RiskLevel.HIGH);
      expect(high?.count).toBe(2);
    });
  });

  describe('getAlerts', () => {
    beforeEach(() => {
      mockPrismaService.alert.findMany.mockResolvedValue([]);
      mockPrismaService.alert.count.mockResolvedValue(0);
      jest.spyOn(service, 'getAlertsWithFullAccounts').mockResolvedValue([]);
    });

    it('should apply filters and pagination', async () => {
      await service.getAlerts('u1', { riskLevel: RiskLevel.HIGH, isResolved: false, page: 2, limit: 5 });

      expect(mockPrismaService.alert.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ riskLevel: RiskLevel.HIGH, isResolved: false }),
          skip: 5,
          take: 5,
        })
      );
    });

    it('should use defaults', async () => {
      const result = await service.getAlerts('u1', {});

      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });
  });

  describe('getTransactionAlertsByTransactionId', () => {
    it('should fetch transaction alerts', async () => {
      mockPrismaService.alert.findMany.mockResolvedValue([]);
      jest.spyOn(service, 'getAlertsWithFullAccounts').mockResolvedValue([]);

      await service.getTransactionAlertsByTransactionId('u1', 'tx1');

      expect(mockPrismaService.alert.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ transactionId: 'tx1' }) })
      );
    });
  });

  describe('getAccountAlerts', () => {
    it('should fetch account alerts', async () => {
      mockPrismaService.alert.findMany.mockResolvedValue([]);
      jest.spyOn(service, 'getAlertsWithFullAccounts').mockResolvedValue([]);

      await service.getAccountAlerts('u1');

      expect(mockPrismaService.alert.findMany).toHaveBeenCalled();
    });
  });

  describe('getAccountAlertsByAccountId', () => {
    it('should fetch alerts by accountId', async () => {
      mockPrismaService.alert.findMany.mockResolvedValue([]);
      jest.spyOn(service, 'getAlertsWithFullAccounts').mockResolvedValue([]);

      await service.getAccountAlertsByAccountId('u1', 'acc1');

      expect(mockPrismaService.alert.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ accountId: 'acc1' }) })
      );
    });
  });

  describe('resolveAlert', () => {
    const dto: ResolveAlertDto = { notes: 'ok', alertType: AlertType.ACCOUNT };

    it('should throw NotFoundException when not found', async () => {
      mockPrismaService.alert.findUnique.mockResolvedValue(null);
      await expect(service.resolveAlert('u1', 'a1', dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when already resolved', async () => {
      mockPrismaService.alert.findUnique.mockResolvedValue({ isResolved: true } as any);
      await expect(service.resolveAlert('u1', 'a1', dto)).rejects.toThrow(BadRequestException);
    });

    it('should resolve and update health when accountId exists', async () => {
      mockPrismaService.alert.findUnique.mockResolvedValue({ isResolved: false, accountId: 'a1' } as any);
      mockPrismaService.alert.update.mockResolvedValue({} as any);

      await service.resolveAlert('u1', 'a1', dto);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(accountsService.updateAccountHealthStatus).toHaveBeenCalledWith('a1');
    });

    it('should not update health when no accountId', async () => {
      mockPrismaService.alert.findUnique.mockResolvedValue({ isResolved: false, accountId: null } as any);
      mockPrismaService.alert.update.mockResolvedValue({} as any);

      await service.resolveAlert('u1', 'a1', dto);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(accountsService.updateAccountHealthStatus).not.toHaveBeenCalled();
    });
  });

  describe('reopenResolvedAlert', () => {
    it('should throw NotFoundException when not found', async () => {
      mockPrismaService.alert.findUnique.mockResolvedValue(null);
      await expect(service.reopenResolvedAlert('u1', 'a1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when not resolved', async () => {
      mockPrismaService.alert.findUnique.mockResolvedValue({ isResolved: false } as any);
      await expect(service.reopenResolvedAlert('u1', 'a1')).rejects.toThrow(BadRequestException);
    });

    it('should reopen and update health when accountId exists', async () => {
      mockPrismaService.alert.findUnique.mockResolvedValue({ isResolved: true, accountId: 'a1' } as any);
      mockPrismaService.alert.update.mockResolvedValue({} as any);

      await service.reopenResolvedAlert('u1', 'a1');

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(accountsService.updateAccountHealthStatus).toHaveBeenCalledWith('a1');
    });

    it('should not update health when no accountId', async () => {
      mockPrismaService.alert.findUnique.mockResolvedValue({ isResolved: true, accountId: null } as any);
      mockPrismaService.alert.update.mockResolvedValue({} as any);

      await service.reopenResolvedAlert('u1', 'a1');

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(accountsService.updateAccountHealthStatus).not.toHaveBeenCalled();
    });
  });
});
