import { DocumentVersionsService } from '@/services';
import { DocumentTypeEnum } from '@repo/shared-types/enums';
import { CreateDocumentVersionInput } from '@repo/shared-types/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const documentVersionsKeys = {
  all: ['documentVersions'] as const,
  lists: () => [...documentVersionsKeys.all, 'list'] as const,
  list: (documentType?: DocumentTypeEnum) => [...documentVersionsKeys.lists(), documentType] as const,
  latest: () => [...documentVersionsKeys.all, 'latest'] as const,
  latestByType: (documentType?: DocumentTypeEnum) => [...documentVersionsKeys.latest(), documentType] as const,
};

export const useDocumentVersions = (documentType?: DocumentTypeEnum) => {
  return useQuery({
    queryKey: documentVersionsKeys.list(documentType),
    queryFn: () => DocumentVersionsService.getAll(documentType),
    refetchOnMount: true,
  });
};

export const useCreateDocumentVersion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDocumentVersionInput | FormData) => DocumentVersionsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentVersionsKeys.all });
    },
  });
};

export const useUpdateDocumentVersion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ documentId, data }: { documentId: string; data: Partial<CreateDocumentVersionInput> | FormData }) =>
      DocumentVersionsService.update(documentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentVersionsKeys.all });
    },
  });
};

export const useDeleteDocumentVersion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (documentId: string) => DocumentVersionsService.delete(documentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentVersionsKeys.all });
    },
  });
};
