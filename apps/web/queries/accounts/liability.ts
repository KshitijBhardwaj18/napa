import { AccountsService } from '@/services/accounts.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LiabilityAccountInput } from '@repo/shared-types/types';
import { alertsKeys } from '../alerts';

export const useCreateLiabilityAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (liabilityAccount: LiabilityAccountInput) => {
      return AccountsService.createLiabilityAccount(liabilityAccount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};

export const useUpdateLiabilityAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      liabilityAccount,
      accountId,
    }: {
      liabilityAccount: Partial<LiabilityAccountInput>;
      accountId: string;
    }) => {
      return AccountsService.updateLiabilityAccount(liabilityAccount, accountId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};
