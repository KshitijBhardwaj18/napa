import { ApiClient } from '@/lib/api-client';
import { AlertTypeEnum, RiskLevelEnum } from '@repo/shared-types/enums';
import { AlertType, AlertFiltersInput, PaginatedResponseType, PaginationParamsInput } from '@repo/shared-types/types';

export interface AlertMetricsResponse {
  metrics: Array<{
    riskLevel: RiskLevelEnum;
    count: number;
  }>;
  resolvedCount: number;
}

export class AlertsService {
  static async getAlerts(params: AlertFiltersInput & PaginationParamsInput) {
    return await ApiClient.get<PaginatedResponseType<AlertType[]>>('/api/alerts', params);
  }

  static async getAlertsMetrics() {
    return await ApiClient.get<AlertMetricsResponse>('/api/alerts/metrics');
  }

  static async getAccountAlerts() {
    return await ApiClient.get<AlertType[]>('/api/alerts/account');
  }

  static async getTransactionAlertsByTransactionId(transactionId: string) {
    return await ApiClient.get<AlertType[]>(`/api/alerts/transaction/${transactionId}`);
  }

  static async getAccountAlertsByAccountId(accountId: string) {
    return await ApiClient.get<AlertType[]>(`/api/alerts/account/${accountId}`);
  }

  static async resolveAlert(alertId: string, notes: string, alertType: AlertTypeEnum) {
    return await ApiClient.post<{ message: string }>(`/api/alerts/${alertId}/resolve`, { notes, alertType });
  }

  static async reopenResolvedAlert(alertId: string) {
    return await ApiClient.post<{ message: string }>(`/api/alerts/${alertId}/reopen`);
  }
}
