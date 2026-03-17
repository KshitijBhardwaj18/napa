import { useQuery } from '@tanstack/react-query';
import { ResourceService } from '@/services/resources.service';

export const resourceKeys = {
  all: ['resources'] as const,
  list: () => [...resourceKeys.all, 'list'] as const,
};

export const useGetResources = () => {
  return useQuery({
    queryKey: resourceKeys.list(),
    queryFn: () => ResourceService.getResources(),
  });
};
