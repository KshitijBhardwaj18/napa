import { ResourcesService } from '@/services';
import { CreateResourceInput } from '@repo/shared-types/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const resourcesKeys = {
  all: ['resources'] as const,
  list: () => [...resourcesKeys.all, 'list'] as const,
};

export const useResources = () => {
  return useQuery({
    queryKey: resourcesKeys.list(),
    queryFn: () => ResourcesService.getResources(),
  });
};

export const useCreateResource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateResourceInput | FormData) => ResourcesService.createResource(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resourcesKeys.all });
    },
  });
};

export const useUpdateResource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ resourceId, data }: { resourceId: string; data: Partial<CreateResourceInput> | FormData }) =>
      ResourcesService.updateResource(resourceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resourcesKeys.all });
    },
  });
};

export const useDeleteResource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resourceId: string) => ResourcesService.deleteResource(resourceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resourcesKeys.all });
    },
  });
};
