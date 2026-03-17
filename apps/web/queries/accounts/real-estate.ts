import { AccountsService } from '@/services/accounts.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { RealEstateAccountInput } from '@repo/shared-types/types';
import { alertsKeys } from '../alerts';

export const useCreateRealEstateAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (realEstateAccount: RealEstateAccountInput) => {
      return AccountsService.createRealEstateAccount(realEstateAccount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};

export const useUpdateRealEstateAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      realEstateAccount,
      accountId,
    }: {
      realEstateAccount: Partial<RealEstateAccountInput>;
      accountId: string;
    }) => {
      return AccountsService.updateRealEstateAccount(realEstateAccount, accountId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsKeys.all });
    },
  });
};
