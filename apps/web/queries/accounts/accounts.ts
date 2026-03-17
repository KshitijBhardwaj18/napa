import { AccountsService } from '@/services/accounts.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { alertsKeys } from '../alerts';

export const accountsKeys = {
  all: ['accounts'] as const,
  list: () => [...accountsKeys.all, 'list'] as const,
  details: (accountId: string) => [...accountsKeys.all, 'details', accountId] as const,
};

export const useCreatePlaidLinkToken = () => {
  return useMutation({
    mutationFn: (products: string[]) => AccountsService.createPlaidLinkToken(products),
  });
};

export const useExchangePlaidPublicToken = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (publicToken: string) => AccountsService.exchangePlaidPublicToken(publicToken),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accountsKeys.list() });
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};

export const useGetAccounts = () => {
  return useQuery({
    queryKey: accountsKeys.list(),
    queryFn: () => AccountsService.getAccounts(),
  });
};

export const useDeleteAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (accountId: string) => AccountsService.deleteAccount(accountId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accountsKeys.list() });
    },
  });
};

export const useGetAccount = (accountId: string) => {
  return useQuery({
    queryKey: accountsKeys.details(accountId),
    queryFn: () => AccountsService.getAccount(accountId),
    enabled: !!accountId,
  });
};
