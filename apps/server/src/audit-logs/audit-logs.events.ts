import { AdminAuditLogCategory, AuditLogCategory } from '@repo/db';
import { AdminAuditLogMetadataType, AuditLogMetadataType, RequestHint } from '@repo/shared-types/types';

export const AuditEvents = {
  LOG: 'audit.log',
  ADMIN_LOG: 'audit.admin.log',
} as const;

export type AuditLogEvent = {
  activity: string;
  category: AuditLogCategory;
  actorUserId: string;
  targetUserId?: string;
  metadata?: AuditLogMetadataType;
  location?: RequestHint;
};

export type AdminAuditLogEvent = {
  adminId: string;
  activity: string;
  category: AdminAuditLogCategory;
  metadata?: AdminAuditLogMetadataType;
};
