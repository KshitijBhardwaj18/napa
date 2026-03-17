import { AccountsService } from '@/services/accounts.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InvestmentPreTaxAccountInput } from '@repo/shared-types/types';
import { alertsKeys } from '../alerts';

export const useCreateInvestmentPreTaxAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (investmentPreTaxAccount: InvestmentPreTaxAccountInput) => {
      return AccountsService.createInvestmentPreTaxAccount(investmentPreTaxAccount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};

export const useUpdateInvestmentPreTaxAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      investmentPreTaxAccount,
      accountId,
    }: {
      investmentPreTaxAccount: Partial<InvestmentPreTaxAccountInput>;
      accountId: string;
    }) => {
      return AccountsService.updateInvestmentPreTaxAccount(investmentPreTaxAccount, accountId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};
