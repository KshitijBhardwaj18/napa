import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TransactionsCrudService } from '../services/crud.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { TransactionRiskAssessmentService } from 'src/alerts/services/risk-assessment.service';
import { AlertType } from '@repo/db';

describe('TransactionsCrudService', () => {
  let service: TransactionsCrudService;

  const mockPrismaService = {
    account: { findFirst: jest.fn() },
    transaction: {
      create: jest.fn(),
      update: jest.fn(),
      groupBy: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  const mockRiskAssessmentService = {
    assessTransactionRisk: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsCrudService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: TransactionRiskAssessmentService, useValue: mockRiskAssessmentService },
      ],
    }).compile();

    service = module.get<TransactionsCrudService>(TransactionsCrudService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createTransaction', () => {
    it('should create transaction, assess risk, and create alerts (category "other" -> null, time -> datetime, empty state -> no location)', async () => {
      mockPrismaService.account.findFirst.mockResolvedValue({ id: 'acc-1' });
      mockPrismaService.transaction.create.mockResolvedValue({ id: 'tx-1' });
      mockRiskAssessmentService.assessTransactionRisk.mockResolvedValue([
        { riskLevel: 'HIGH', title: 'A', description: 'D' },
        { riskLevel: 'LOW', title: 'B', description: 'E' },
      ]);
      mockPrismaService.transaction.update.mockResolvedValue({ id: 'tx-1' });

      const result = await service.createTransaction('u1', {
        accountId: 'acc-1',
        amount: 123,
        date: '2025-01-01',
        time: '13:05',
        merchantName: 'M',
        description: 'Desc',
        state: '',
        paymentChannel: 'ONLINE',
        category: ' other ',
      } as any);

      expect(mockPrismaService.transaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            accountId: 'acc-1',
            userId: 'u1',
            amount: 123,
            category: null,
            datetime: expect.any(Date),
            location: undefined,
            pending: false,
          }),
        })
      );

      expect(mockRiskAssessmentService.assessTransactionRisk).toHaveBeenCalledWith({ id: 'tx-1' });
      expect(mockPrismaService.transaction.update).toHaveBeenCalledWith({
        where: { id: 'tx-1' },
        data: {
          alerts: {
            create: [
              expect.objectContaining({ alertType: AlertType.TRANSACTION, userId: 'u1' }),
              expect.objectContaining({ alertType: AlertType.TRANSACTION, userId: 'u1' }),
            ],
          },
        },
      });

      expect(result).toEqual({ message: 'Transaction created successfully' });
    });

    it('should create transaction without time (datetime null) and with location when state provided', async () => {
      mockPrismaService.account.findFirst.mockResolvedValue({ id: 'acc-1' });
      mockPrismaService.transaction.create.mockResolvedValue({ id: 'tx-2' });
      mockRiskAssessmentService.assessTransactionRisk.mockResolvedValue([]);
      mockPrismaService.transaction.update.mockResolvedValue({ id: 'tx-2' });

      await service.createTransaction('u1', {
        accountId: 'acc-1',
        amount: 10,
        date: '2025-01-02',
        merchantName: 'M',
        state: 'CA',
        paymentChannel: 'POS',
        category: 'FOOD',
      } as any);

      expect(mockPrismaService.transaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            datetime: null,
            location: { state: 'CA' },
            category: 'FOOD',
          }),
        })
      );
    });

    it('should throw NotFoundException when account is not found', async () => {
      mockPrismaService.account.findFirst.mockResolvedValue(null);

      await expect(
        service.createTransaction('u1', {
          accountId: 'acc-404',
          amount: 1,
          date: '2025-01-01',
          merchantName: 'M',
          state: 'CA',
          paymentChannel: 'POS',
          category: 'FOOD',
        } as any)
      ).rejects.toThrow(NotFoundException);
    });

    it('should swallow risk assessment errors and still return success', async () => {
      mockPrismaService.account.findFirst.mockResolvedValue({ id: 'acc-1' });
      mockPrismaService.transaction.create.mockResolvedValue({ id: 'tx-3' });
      mockRiskAssessmentService.assessTransactionRisk.mockRejectedValue(new Error('boom'));

      const result = await service.createTransaction('u1', {
        accountId: 'acc-1',
        amount: 1,
        date: '2025-01-01',
        merchantName: 'M',
        state: 'CA',
        paymentChannel: 'POS',
        category: '',
      } as any);

      expect(mockPrismaService.transaction.update).not.toHaveBeenCalled();
      expect(result).toEqual({ message: 'Transaction created successfully' });
    });
  });

  describe('getCategories', () => {
    it('should group categories by user', async () => {
      mockPrismaService.transaction.groupBy.mockResolvedValue([{ category: 'FOOD', _count: 2 }]);

      const result = await service.getCategories('u1');

      expect(mockPrismaService.transaction.groupBy).toHaveBeenCalledWith({
        by: ['category'],
        where: { userId: 'u1', category: { not: null } },
        _count: true,
      });
      expect(result).toEqual([{ category: 'FOOD', _count: 2 }]);
    });
  });

  describe('getTransactions', () => {
    it('should return paginated transactions with filters', async () => {
      mockPrismaService.transaction.findMany.mockResolvedValue([{ id: 'tx-1' }]);
      mockPrismaService.transaction.count.mockResolvedValue(50);

      const result = await service.getTransactions('u1', {
        categories: ['FOOD'],
        accountTypes: ['BANK'],
        searchQuery: 'amazon',
        minAmount: 10,
        maxAmount: 20,
        fromDate: '2025-01-01',
        toDate: '2025-01-02',
        page: 2,
        limit: 10,
      } as any);

      expect(mockPrismaService.transaction.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'u1',
            category: { in: ['FOOD'] },
            amount: { gte: 10, lte: 20 },
            date: expect.objectContaining({
              gte: expect.any(Date),
              lte: expect.any(Date),
            }),
            OR: expect.any(Array),
          }),
          skip: 10,
          take: 10,
          include: expect.objectContaining({
            account: expect.any(Object),
            alerts: expect.any(Object),
          }),
        })
      );
      expect(mockPrismaService.transaction.count).toHaveBeenCalledWith({
        where: expect.objectContaining({ userId: 'u1' }),
      });
      expect(result).toEqual({ data: [{ id: 'tx-1' }], totalCount: 50, page: 2, limit: 10 });
    });

    it('should use defaults and handle empty filters', async () => {
      mockPrismaService.transaction.findMany.mockResolvedValue([]);
      mockPrismaService.transaction.count.mockResolvedValue(0);

      const result = await service.getTransactions('u1', {} as any);

      expect(mockPrismaService.transaction.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'u1' },
          skip: 0,
          take: 10,
        })
      );
      expect(result).toEqual({ data: [], totalCount: 0, page: 1, limit: 10 });
    });
  });
});
