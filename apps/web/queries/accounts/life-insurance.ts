import { AccountsService } from '@/services/accounts.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LifeInsuranceAccountInput } from '@repo/shared-types/types';
import { alertsKeys } from '../alerts';

export const useCreateLifeInsuranceAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (lifeInsuranceAccount: LifeInsuranceAccountInput) => {
      return AccountsService.createLifeInsuranceAccount(lifeInsuranceAccount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};

export const useUpdateLifeInsuranceAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      lifeInsuranceAccount,
      accountId,
    }: {
      lifeInsuranceAccount: Partial<LifeInsuranceAccountInput>;
      accountId: string;
    }) => {
      return AccountsService.updateLifeInsuranceAccount(lifeInsuranceAccount, accountId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};
