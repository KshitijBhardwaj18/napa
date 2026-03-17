import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { UsersService } from '@/services/users.service';

export const userKeys = {
  all: ['user'] as const,
  documentStatus: () => [...userKeys.all, 'document-status'] as const,
};

export const useAcceptDocuments = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => UsersService.acceptDocuments(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.documentStatus() });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useGetAcceptedDocumentsStatus = () => {
  return useQuery({
    queryKey: userKeys.documentStatus(),
    queryFn: () => UsersService.getAcceptedDocumentsStatus(),
  });
};
