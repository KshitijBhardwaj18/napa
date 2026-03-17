import { AlertsService } from '@/services';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTypeEnum } from '@repo/shared-types/enums';
import { accountsKeys } from './accounts';
import { AlertFiltersInput, PaginationParamsInput } from '@repo/shared-types/types';

export const alertsKeys = {
  all: ['alerts'] as const,
  list: (filters: AlertFiltersInput & PaginationParamsInput) => [...alertsKeys.all, 'list', filters] as const,
  account: () => [...alertsKeys.all, 'account'] as const,
  accountByAccountId: (accountId: string) => [...alertsKeys.all, 'account', accountId] as const,
  metrics: () => [...alertsKeys.all, 'metrics'] as const,
  transactionByTransactionId: (transactionId: string) => [...alertsKeys.all, 'transaction', transactionId] as const,
};

export const useAlerts = (filters: AlertFiltersInput & PaginationParamsInput) => {
  return useQuery({
    queryKey: alertsKeys.list(filters),
    queryFn: () => AlertsService.getAlerts(filters),
  });
};

export const useTransactionAlertsByTransactionId = (transactionId: string) => {
  return useQuery({
    queryKey: alertsKeys.transactionByTransactionId(transactionId),
    queryFn: () => AlertsService.getTransactionAlertsByTransactionId(transactionId),
    enabled: !!transactionId,
  });
};

export const useAlertsMetrics = () => {
  return useQuery({
    queryKey: alertsKeys.metrics(),
    queryFn: () => AlertsService.getAlertsMetrics(),
  });
};

export const useAccountAlerts = () => {
  return useQuery({
    queryKey: alertsKeys.account(),
    queryFn: () => AlertsService.getAccountAlerts(),
  });
};

export const useAccountAlertsByAccountId = (accountId: string) => {
  return useQuery({
    queryKey: alertsKeys.accountByAccountId(accountId),
    queryFn: () => AlertsService.getAccountAlertsByAccountId(accountId),
    enabled: !!accountId,
  });
};

export const useResolveAlert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ alertId, notes, alertType }: { alertId: string; notes: string; alertType: AlertTypeEnum }) =>
      AlertsService.resolveAlert(alertId, notes, alertType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
      queryClient.invalidateQueries({ queryKey: accountsKeys.list() });
    },
  });
};

export const useReopenResolvedAlert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (alertId: string) => AlertsService.reopenResolvedAlert(alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
      queryClient.invalidateQueries({ queryKey: accountsKeys.list() });
    },
  });
};
