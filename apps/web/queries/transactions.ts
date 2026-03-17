import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TransactionsService } from '@/services';
import {
  AccountTransactionFiltersInput,
  CreateTransactionInput,
  PaginationParamsInput,
} from '@repo/shared-types/types';
import { toast } from 'sonner';
import { alertsKeys } from './alerts';

export const transactionsKeys = {
  all: ['transactions'] as const,
  list: (filters: AccountTransactionFiltersInput & PaginationParamsInput) =>
    [...transactionsKeys.all, 'list', filters] as const,
  categories: ['categories'] as const,
};

export const useTransactions = (filters: AccountTransactionFiltersInput & PaginationParamsInput) => {
  return useQuery({
    queryKey: transactionsKeys.list(filters),
    queryFn: () => TransactionsService.getTransactions(filters),
  });
};

export const useCategories = () => {
  return useQuery({
    queryKey: transactionsKeys.categories,
    queryFn: () => TransactionsService.getCategories(),
  });
};

export const useCreateTransaction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (createTransactionInput: CreateTransactionInput) =>
      TransactionsService.createTransaction(createTransactionInput),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
      queryClient.invalidateQueries({ queryKey: transactionsKeys.categories });
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};

export const useSyncTransactions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => TransactionsService.syncTransactions(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
      if (data.totalTransactionsSynced > 0) {
        toast.success(`${data.totalTransactionsSynced} transactions synced successfully`);
        queryClient.invalidateQueries({ queryKey: transactionsKeys.categories });
        queryClient.invalidateQueries({ queryKey: alertsKeys.all });
      } else {
        toast.info('No new transactions to sync');
      }
    },
  });
};
