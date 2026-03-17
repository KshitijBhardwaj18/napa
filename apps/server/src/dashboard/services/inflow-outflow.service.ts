import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from '@repo/db';
import { PeriodGranularity, PeriodQueryDto } from '../dto/period-query.dto';
import { DashboardHelperService } from './dashboard-helper.service';

type MonthTotals = { inflow: number; outflow: number };

@Injectable()
export class InflowOutflowService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly dashboardHelperService: DashboardHelperService
  ) {}

  async getInflowOutflow(ownerUserId: string, queryDto: PeriodQueryDto) {
    const { fromDate, toDate } = this.dashboardHelperService.convertToDateRange(queryDto.fromDate, queryDto.toDate);
    const granularity = queryDto.granularity ?? PeriodGranularity.MONTH;

    const where: Prisma.TransactionWhereInput = {
      userId: ownerUserId,
      date: {
        gte: fromDate,
        lte: toDate,
      },
    };

    const transactions = await this.prisma.transaction.findMany({
      where,
      select: { amount: true, date: true },
      orderBy: { date: 'asc' },
    });

    const bucketKeys =
      granularity === PeriodGranularity.WEEK
        ? this.dashboardHelperService.listWeekKeysInRange(fromDate, toDate)
        : this.dashboardHelperService.listMonthKeysInRange(fromDate, toDate);

    const bucketMap = new Map<string, MonthTotals>();
    bucketKeys.forEach((key) => bucketMap.set(key, { inflow: 0, outflow: 0 }));

    for (const tx of transactions) {
      const key =
        granularity === PeriodGranularity.WEEK
          ? this.dashboardHelperService.toWeekKey(tx.date)
          : this.dashboardHelperService.toMonthKey(tx.date);
      const entry = bucketMap.get(key);
      if (!entry) continue;

      const amount = tx.amount ?? 0;
      if (amount > 0) {
        entry.outflow += amount;
      } else if (amount < 0) {
        entry.inflow += Math.abs(amount);
      }
    }

    const cashflow = bucketKeys.map((bucket) => {
      const entry = bucketMap.get(bucket) ?? { inflow: 0, outflow: 0 };
      return {
        bucket,
        inflow: this.dashboardHelperService.round(entry.inflow),
        outflow: this.dashboardHelperService.round(entry.outflow),
      };
    });

    const totalInflow = cashflow.reduce((sum, item) => sum + item.inflow, 0);
    const totalOutflow = cashflow.reduce((sum, item) => sum + item.outflow, 0);

    const total = {
      inflow: this.dashboardHelperService.round(totalInflow),
      outflow: this.dashboardHelperService.round(totalOutflow),
      saved: this.dashboardHelperService.round(totalInflow - totalOutflow),
    };

    return {
      cashflow,
      total,
    };
  }
}
