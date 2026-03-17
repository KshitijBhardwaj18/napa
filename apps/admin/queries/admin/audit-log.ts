import { useQuery } from '@tanstack/react-query';
import { AdminService } from '@/services';
import { AuditLogsQueryInput } from '@repo/shared-types/types';

export const adminAuditLogKeys = {
  all: ['adminAuditLogs'] as const,
  list: (params?: AuditLogsQueryInput) => [...adminAuditLogKeys.all, params] as const,
};

export const useAdminAuditLogs = (params?: AuditLogsQueryInput) => {
  return useQuery({
    queryKey: adminAuditLogKeys.list(params),
    queryFn: () => AdminService.getAdminAuditLogs(params),
  });
};
