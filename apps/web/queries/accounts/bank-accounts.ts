import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BankAccountInput } from '@repo/shared-types/types';
import { AccountsService } from '@/services';
import { alertsKeys } from '../alerts';

export const useCreateBankAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bankAccount: BankAccountInput) => AccountsService.createBankAccount(bankAccount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};

export const useUpdateBankAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bankAccount, accountId }: { bankAccount: Partial<BankAccountInput>; accountId: string }) =>
      AccountsService.updateBankAccount(bankAccount, accountId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};
