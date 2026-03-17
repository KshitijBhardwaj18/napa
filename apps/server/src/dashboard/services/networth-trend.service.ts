import { Injectable } from '@nestjs/common';
import { DashboardHelperService } from './dashboard-helper.service';
import { PeriodGranularity, PeriodQueryDto } from '../dto/period-query.dto';
import { AccountType } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { snapshotTrendMonthlySql, snapshotTrendWeeklySql } from '../sql/snapshot-trend.sql';

@Injectable()
export class NetWorthTrendService {
  constructor(
    private readonly dashboardHelperService: DashboardHelperService,
    private readonly prisma: PrismaService
  ) {}

  async getNetWorthTrend(ownerUserId: string, queryDto: PeriodQueryDto) {
    const { fromDate, toDate } = this.dashboardHelperService.convertToDateRange(queryDto.fromDate, queryDto.toDate);

    const granularity = queryDto.granularity ?? PeriodGranularity.MONTH;
    const bucketKeys =
      granularity === PeriodGranularity.WEEK
        ? this.dashboardHelperService.listWeekKeysInRange(fromDate, toDate)
        : this.dashboardHelperService.listMonthKeysInRange(fromDate, toDate);

    const sql =
      granularity === PeriodGranularity.WEEK
        ? snapshotTrendWeeklySql(fromDate.toISOString(), toDate.toISOString(), ownerUserId)
        : snapshotTrendMonthlySql(fromDate.toISOString(), toDate.toISOString(), ownerUserId);

    const rows = await this.prisma.$queryRaw<
      {
        month?: Date;
        week?: Date;
        account_id: string;
        type: AccountType;
        value: number;
      }[]
    >(sql);

    const grouped = new Map<string, { assets: number; liabilities: number }>();

    for (const row of rows) {
      const date = granularity === PeriodGranularity.WEEK ? row.week : row.month;
      if (!date) continue;
      const bucketKey =
        granularity === PeriodGranularity.WEEK
          ? this.dashboardHelperService.toWeekKey(date)
          : this.dashboardHelperService.toMonthKey(date);

      if (!grouped.has(bucketKey)) {
        grouped.set(bucketKey, { assets: 0, liabilities: 0 });
      }

      const bucket = grouped.get(bucketKey)!;

      if (
        row.type === AccountType.BANK ||
        row.type === AccountType.INVESTMENT ||
        row.type === AccountType.INVESTMENT_PRETAX ||
        row.type === AccountType.REAL_ESTATE ||
        row.type === AccountType.INSURANCE
      ) {
        bucket.assets += row.value;
      }

      if (row.type === AccountType.LIABILITY) {
        bucket.liabilities += row.value;
      }
    }

    const trend = bucketKeys.map((bucket) => {
      const current = grouped.get(bucket);

      const assets = current ? this.dashboardHelperService.round(current.assets) : null;
      const liabilities = current ? this.dashboardHelperService.round(current.liabilities) : null;
      const netWorth =
        assets === null || liabilities === null ? null : this.dashboardHelperService.round(assets - liabilities);

      return {
        bucket,
        assets,
        liabilities,
        netWorth,
      };
    });

    return {
      trend,
    };
  }
}
