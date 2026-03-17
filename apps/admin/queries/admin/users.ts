import { AdminService } from '@/services';
import {
  AdminUpdatePreferencesInput,
  AdminUpdateSecurityInput,
  AdminUpdateUserDetailsInput,
  AdminUserListQueryInput,
} from '@repo/shared-types/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const userKeys = {
  all: ['adminUsers'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params?: AdminUserListQueryInput) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
  delegates: () => [...userKeys.all, 'delegate'] as const,
  delegate: (id: string) => [...userKeys.delegates(), id] as const,
  auditLogs: () => [...userKeys.all, 'audit-logs'] as const,
  auditLogsList: (id: string, params?: AdminUserListQueryInput) =>
    [...userKeys.auditLogs(), id, ...(params ? [params] : [])] as const,
};

export const useAdminUsers = (params?: AdminUserListQueryInput) => {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => AdminService.getAllPrimaryUsers(params),
  });
};

export const useAdminUser = (id: string) => {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => AdminService.getPrimaryUser(id),
    enabled: !!id,
  });
};

export const useAdminUserAuditLogsList = (id: string, params?: AdminUserListQueryInput) => {
  return useQuery({
    queryKey: userKeys.auditLogsList(id, params),
    queryFn: () => AdminService.getPrimaryUserAuditLogs(id, params),
    enabled: !!id,
  });
};

export const useAdminDelegate = (delegateId: string) => {
  return useQuery({
    queryKey: userKeys.delegate(delegateId),
    queryFn: () => AdminService.getDelegate(delegateId),
    enabled: !!delegateId,
  });
};

export const useUpdateUserDetails = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: AdminUpdateUserDetailsInput }) =>
      AdminService.updatePrimaryUserDetails(userId, data),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
};

export const useUpdateUserSecurity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: AdminUpdateSecurityInput }) =>
      AdminService.updatePrimaryUserSecurity(userId, data),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
};

export const useUpdateUserPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: AdminUpdatePreferencesInput }) =>
      AdminService.updatePrimaryUserPreferences(userId, data),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
};

export const useUpdateDelegateDetails = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ delegateId, data }: { delegateId: string; data: AdminUpdateUserDetailsInput }) =>
      AdminService.updateDelegateDetails(delegateId, data),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
};

export const useUpdateDelegateSecurity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ delegateId, data }: { delegateId: string; data: AdminUpdateSecurityInput }) =>
      AdminService.updateDelegateSecurity(delegateId, data),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
};

export const useUpdateDelegatePreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ delegateId, data }: { delegateId: string; data: AdminUpdatePreferencesInput }) =>
      AdminService.updateDelegatePreferences(delegateId, data),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
};

export const useRestorePrimaryUserAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => AdminService.restorePrimaryUserAccount(userId),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
};

export const useDeletePrimaryUserAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => AdminService.deletePrimaryUserAccount(userId),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
};

export const useRestoreDelegateAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (delegateId: string) => AdminService.restoreDelegateAccount(delegateId),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
};

export const useDeleteDelegateAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (delegateId: string) => AdminService.deleteDelegateAccount(delegateId),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
};
