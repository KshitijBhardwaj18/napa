import { CreateDelegateInput, DelegateService } from '@/services';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';
import { DelegateProfileInput, DelegateType, RegisterPasswordInput } from '@repo/shared-types/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const delegateKeys = {
  all: ['delegates'] as const,
  list: () => [...delegateKeys.all, 'list'] as const,
};

export const useDelegates = () => {
  return useQuery({
    queryKey: delegateKeys.list(),
    queryFn: () => DelegateService.getDelegates(),
  });
};

export const useCheckDuplicate = () => {
  return useMutation({
    mutationFn: (data: { email: string; phoneNumber: string; delegateId?: string }) =>
      DelegateService.checkDuplicate(data),
  });
};

export const useCreateDelegate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (delegate: CreateDelegateInput) => DelegateService.createDelegate(delegate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: delegateKeys.list() });
    },
  });
};

export const useUpdateDelegate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ delegateId, delegate }: { delegateId: string; delegate: Partial<DelegateType> }) =>
      DelegateService.updateDelegate(delegateId, delegate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: delegateKeys.list() });
    },
  });
};

export const useRevokeDelegate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (delegateId: string) => DelegateService.revokeDelegate(delegateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: delegateKeys.list() });
    },
  });
};

// Invitation flow
export const useCreateProfile = () => {
  return useMutation({
    mutationFn: (data: DelegateProfileInput & { token: string }) => DelegateService.createProfile(data),
  });
};

export const useCreatePassword = () => {
  return useMutation({
    mutationFn: (data: RegisterPasswordInput & { token: string }) => DelegateService.createPassword(data),
  });
};

export const useCreateMFA = () => {
  return useMutation({
    mutationFn: (data: { method: AuthenticationMethodEnum } & { token: string }) => DelegateService.createMFA(data),
  });
};

export const useVerifyMFA = () => {
  return useMutation({
    mutationFn: (data: { code: string; method: AuthenticationMethodEnum; email: string }) =>
      DelegateService.verifyMFA(data),
  });
};
