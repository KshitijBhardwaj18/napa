import { PrismaService } from 'src/prisma/prisma.service';
import { FilterTransactionsDto } from '../dto/filter-transactions.dto';
import { GetTransactionsDto } from '../dto/get-transactions.dto';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { AccountType, AlertType, Prisma, RiskLevel } from '@repo/db';
import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { TransactionRiskAssessmentService } from '../../alerts/services/risk-assessment.service';
import { PaginatedResponseType } from '@repo/shared-types/types';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvents } from 'src/notifications/notification.events';
import { AlertsSummaryPayload } from 'src/notifications/helpers/notification-payloads';

@Injectable()
export class TransactionsCrudService {
  private readonly logger = new Logger(TransactionsCrudService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly riskAssessmentService: TransactionRiskAssessmentService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  private buildTransactionFilter(filterTransactionsDto: FilterTransactionsDto) {
    const { categories, accountTypes, searchQuery, minAmount, maxAmount, fromDate, toDate } = filterTransactionsDto;
    const whereClause: Prisma.TransactionWhereInput = {};

    if (categories) {
      if (Array.isArray(categories)) {
        whereClause.category = { in: categories };
      }
    }

    if (accountTypes) {
      if (Array.isArray(accountTypes)) {
        whereClause.account = {
          type: { in: accountTypes as AccountType[] },
        };
      }
    }

    if (searchQuery) {
      const institutionSearch = {
        institutionName: { contains: searchQuery, mode: 'insensitive' } as Prisma.StringFilter,
      };
      whereClause.OR = [
        // description and merchant name
        { description: { contains: searchQuery, mode: 'insensitive' } },
        { merchantName: { contains: searchQuery, mode: 'insensitive' } },

        // institution name
        { account: { plaidAccount: institutionSearch } },
        { account: { bankAccount: institutionSearch } },
        { account: { investmentAccount: institutionSearch } },
        { account: { investmentPreTaxAccount: institutionSearch } },
        { account: { liabilityAccount: institutionSearch } },
        { account: { lifeInsuranceAccount: institutionSearch } },

        // transaction type
        { paymentChannel: { contains: searchQuery, mode: 'insensitive' } },
      ];
    }

    if (minAmount || maxAmount) {
      whereClause.amount = {};
      if (minAmount) {
        whereClause.amount.gte = minAmount;
      }
      if (maxAmount) {
        whereClause.amount.lte = maxAmount;
      }
    }

    if (fromDate || toDate) {
      whereClause.date = {};

      if (fromDate) {
        whereClause.date.gte = new Date(fromDate);
      }

      if (toDate) {
        // Set to end of day for inclusive filtering
        const endOfDay = new Date(toDate);
        endOfDay.setHours(23, 59, 59, 999);
        whereClause.date.lte = endOfDay;
      }
    }
    return whereClause;
  }

  async createTransaction(ownerUserId: string, createTransactionDto: CreateTransactionDto) {
    const { accountId, amount, date, time, merchantName, description, state, paymentChannel, category } =
      createTransactionDto;

    let transactionCategory: string | null = category;
    if (!category || category.trim().toLowerCase() === 'other') {
      transactionCategory = null;
    }

    const account = await this.prisma.account.findFirst({
      where: {
        id: accountId,
        userId: ownerUserId,
      },
    });

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    // Create datetime from date and time (if provided)
    const transactionDate = new Date(date);
    let transactionDateTime: Date | null = null;

    if (time) {
      // Parse time in HH:mm format and combine with date
      const [hours, minutes] = time.split(':').map(Number);
      transactionDateTime = new Date(date);
      transactionDateTime.setHours(hours, minutes, 0, 0);
    }

    const transaction = await this.prisma.transaction.create({
      data: {
        plaidTransactionId: `manual_${randomUUID()}`,
        accountId,
        userId: ownerUserId,
        amount,
        date: transactionDate,
        datetime: transactionDateTime, // Set datetime if time was provided
        merchantName,
        description,
        location: state ? { state } : undefined,
        paymentChannel,
        category: transactionCategory,
        pending: false,
      },
    });

    try {
      const riskAssessmentResult = await this.riskAssessmentService.assessTransactionRisk(transaction);

      await this.prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          alerts: {
            create: riskAssessmentResult.map((result) => ({
              riskLevel: result.riskLevel,
              title: result.title,
              description: result.description,
              userId: ownerUserId,
              alertType: AlertType.TRANSACTION,
            })),
          },
        },
      });

      const actionable = riskAssessmentResult.some(
        (r) => r.riskLevel === RiskLevel.MEDIUM || r.riskLevel === RiskLevel.HIGH || r.riskLevel === RiskLevel.CRITICAL
      );
      if (actionable) {
        const summaryPayload: AlertsSummaryPayload = riskAssessmentResult.reduce(
          (acc, result) => {
            if (
              result.riskLevel !== RiskLevel.MEDIUM &&
              result.riskLevel !== RiskLevel.HIGH &&
              result.riskLevel !== RiskLevel.CRITICAL
            ) {
              return acc;
            }
            const title = result.title ?? 'Transaction Alert';
            if (result.riskLevel === RiskLevel.CRITICAL) acc.alerts[RiskLevel.CRITICAL]?.push(title);
            else if (result.riskLevel === RiskLevel.HIGH) acc.alerts[RiskLevel.HIGH]?.push(title);
            else acc.alerts[RiskLevel.MEDIUM]?.push(title);
            return acc;
          },
          {
            userId: ownerUserId,
            alerts: {
              [RiskLevel.MEDIUM]: [],
              [RiskLevel.HIGH]: [],
              [RiskLevel.CRITICAL]: [],
            },
          } as AlertsSummaryPayload
        );
        this.eventEmitter.emit(NotificationEvents.FINANCIAL_ALERTS, summaryPayload);
      }

      this.logger.log(
        `Transaction ${transaction.id} assessed with risk level: ${riskAssessmentResult.map((result) => result.riskLevel).join(', ')}`
      );
    } catch (error) {
      this.logger.error(`Failed to assess risk for transaction ${transaction.id}:`, error);
    }

    return { message: 'Transaction created successfully' };
  }

  async getCategories(ownerUserId: string) {
    return await this.prisma.transaction.groupBy({
      by: ['category'],
      where: {
        userId: ownerUserId,
        category: { not: null },
      },
      _count: true,
    });
  }

  async getTransactions(
    ownerUserId: string,
    getTransactionsDto: GetTransactionsDto
  ): Promise<PaginatedResponseType<any>> {
    const { page = 1, limit = 10, ...filters } = getTransactionsDto;
    const whereClause = this.buildTransactionFilter(filters);

    const [transactions, totalCount] = await Promise.all([
      this.prisma.transaction.findMany({
        where: {
          userId: ownerUserId,
          ...whereClause,
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ date: 'desc' }, { datetime: 'desc' }, { createdAt: 'desc' }],
        include: {
          account: {
            include: {
              plaidAccount: true,
            },
          },
          alerts: {
            where: {
              alertType: AlertType.TRANSACTION,
            },
          },
        },
      }),
      this.prisma.transaction.count({
        where: {
          userId: ownerUserId,
          ...whereClause,
        },
      }),
    ]);

    return {
      data: transactions,
      totalCount,
      page,
      limit,
    };
  }
}
