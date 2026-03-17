import { useQuery } from '@tanstack/react-query';
import { SettingsService } from '@/services';
import { AuditLogsQueryInput } from '@repo/shared-types/types';

export const auditLogKeys = {
  all: ['auditLogs'] as const,
  lists: () => [...auditLogKeys.all, 'list'] as const,
  list: (params?: AuditLogsQueryInput) => [...auditLogKeys.lists(), params] as const,
};

export const useAuditLogs = (params?: AuditLogsQueryInput) => {
  return useQuery({
    queryKey: auditLogKeys.list(params),
    queryFn: () => SettingsService.getAuditLogs(params),
  });
};
