import { PaginationParamsInput } from './pagination.type';
import { AdminAuditLog, AuditLog, DelegatePermissionLevel, UserRole } from '@repo/db';
import { UserType } from './user.type';
import { AdminUserType } from './admin.type';

export type AuditLogsQueryInput = PaginationParamsInput & {
  search?: string;
  startDate?: string;
  endDate?: string;
};

export type AuditLogsType = AuditLog & {
  actorUser?: UserType | null;
  targetUser?: UserType | null;
  metadata?: AuditLogMetadataType | null;
};

export type AdminAuditLogType = AdminAuditLog & {
  admin: AdminUserType;
  metadata?: AdminAuditLogMetadataType | null;
};

export type AuditLogMetadataType = {
  ownerUserId?: string;
  role?: UserRole;
  method?: string;
  changedPreferences?: Record<string, unknown>;
  changedFields?: string[];
  reason?: string;
  delegateId?: string;
  delegateName?: string;
  accessLevel?: DelegatePermissionLevel;
  targetUserNameFallback?: string;
};

export type AdminAuditLogMetadataType = {
  targetUserId?: string;
  targetUserEmail?: string;
  targetUserName?: string;
  targetType?: UserRole;
  delegateId?: string;
  resourceId?: string;
  resourceTitle?: string;
  documentId?: string;
  documentType?: DocumentType;
  targetAdminId?: string;
  targetAdminEmail?: string;
};
