import { AdminUsersManagementService } from '@/services';
import { AdminUserListQueryInput, CreateAdminInput } from '@repo/shared-types/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export const adminUsersKeys = {
  all: ['adminAdminUsers'] as const,
  lists: () => [...adminUsersKeys.all, 'list'] as const,
  list: (params?: AdminUserListQueryInput) => [...adminUsersKeys.lists(), params] as const,
};

export const useAdminUsersList = (params?: AdminUserListQueryInput) => {
  return useQuery({
    queryKey: adminUsersKeys.list(params),
    queryFn: () => AdminUsersManagementService.getAllAdminUsers(params),
  });
};

export const useCreateAdmin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAdminInput) => AdminUsersManagementService.createAdminUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminUsersKeys.all });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdateAdmin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateAdminInput> }) =>
      AdminUsersManagementService.updateAdminUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminUsersKeys.all });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteAdmin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => AdminUsersManagementService.deleteAdminUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminUsersKeys.all });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
