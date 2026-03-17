import { AccountsService } from '@/services/accounts.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InvestmentAccountInput } from '@repo/shared-types/types';
import { alertsKeys } from '../alerts';

export const useCreateInvestmentAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (investmentAccount: InvestmentAccountInput) => {
      return AccountsService.createInvestmentAccount(investmentAccount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};

export const useUpdateInvestmentAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      investmentAccount,
      accountId,
    }: {
      investmentAccount: Partial<InvestmentAccountInput>;
      accountId: string;
    }) => {
      return AccountsService.updateInvestmentAccount(investmentAccount, accountId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};
