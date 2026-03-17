import { useQuery } from '@tanstack/react-query';
import { DashboardService } from '@/services/dashboard.service';
import { DashboardPeriodFiltersInput } from '@repo/shared-types/types';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  inflowOutflow: (inflowOutflowFilters: DashboardPeriodFiltersInput) =>
    [...dashboardKeys.all, 'inflow-outflow', inflowOutflowFilters] as const,
  netWorthTrend: (netWorthTrendFilters: DashboardPeriodFiltersInput) =>
    [...dashboardKeys.all, 'net-worth-trend', netWorthTrendFilters] as const,
};

export const useInflowOutflowSummary = (inflowOutflowFilters: DashboardPeriodFiltersInput) =>
  useQuery({
    queryKey: dashboardKeys.inflowOutflow(inflowOutflowFilters),
    queryFn: () => DashboardService.getInflowOutflowSummary(inflowOutflowFilters),
  });

export const useNetWorthTrend = (netWorthTrendFilters: DashboardPeriodFiltersInput) =>
  useQuery({
    queryKey: dashboardKeys.netWorthTrend(netWorthTrendFilters),
    queryFn: () => DashboardService.getNetWorthTrend(netWorthTrendFilters),
  });
