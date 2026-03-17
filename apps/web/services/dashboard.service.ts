import { ApiClient } from '@/lib/api-client';
import { DashboardPeriodFiltersInput } from '@repo/shared-types/types';

export type InflowOutflowSummaryResponse = {
  cashflow: { bucket: string; inflow: number; outflow: number }[];
  total: {
    inflow: number;
    outflow: number;
    saved: number;
  };
};

export type MetricKey = 'assets' | 'liabilities' | 'netWorth';

export type TrendItem = { bucket: string } & Record<MetricKey, number | null>;

export type NetWorthTrendResponse = {
  trend: TrendItem[];
};

export class DashboardService {
  static async getInflowOutflowSummary(filters: DashboardPeriodFiltersInput) {
    return await ApiClient.get<InflowOutflowSummaryResponse>('/api/dashboard/inflow-outflow', filters);
  }

  static async getNetWorthTrend(filters: DashboardPeriodFiltersInput) {
    return await ApiClient.get<NetWorthTrendResponse>('/api/dashboard/net-worth-trend', filters);
  }
}
