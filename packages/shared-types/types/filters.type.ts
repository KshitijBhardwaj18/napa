import { PeriodGranularityEnum, RiskLevelEnum } from '../enums';

export type AccountTransactionFiltersInput = {
  categories?: string[];
  accountTypes?: string[];
  searchQuery?: string;
  minAmount?: number;
  maxAmount?: number;
  fromDate?: string;
  toDate?: string;
};

export type DashboardPeriodFiltersInput = {
  fromDate: string;
  toDate: string;
  granularity?: PeriodGranularityEnum;
};

export type AlertFiltersInput = {
  riskLevel?: RiskLevelEnum;
  isResolved?: boolean;
};
