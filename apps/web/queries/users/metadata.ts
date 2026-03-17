import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UsersService } from '@/services/users.service';
import { UserMetadataType } from '@repo/shared-types/types';
import { toast } from 'sonner';

export const userKeys = {
  all: ['user'] as const,
  metadata: () => [...userKeys.all, 'metadata'] as const,
};

export const useGetUserMetadata = () => {
  return useQuery({
    queryKey: userKeys.metadata(),
    queryFn: () => UsersService.getMetadata(),
  });
};

export const useUpdateUserMetadata = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<UserMetadataType>) => UsersService.updateMetadata(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.metadata() });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
