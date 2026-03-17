import { ApiClient } from '@/lib/api-client';
import {
  AdminUpdatePreferencesInput,
  AdminUpdateSecurityInput,
  AdminUpdateUserDetailsInput,
  AdminAuditLogType,
  AuditLogsType,
  AdminUserListQueryInput,
  DelegateType,
  PaginatedResponseType,
  UserType,
  AuditLogsQueryInput,
} from '@repo/shared-types/types';

export class AdminService {
  static async getAllPrimaryUsers(params?: AdminUserListQueryInput) {
    return await ApiClient.get<PaginatedResponseType<UserType[]>>('/api/admin/users', params);
  }

  static async getPrimaryUser(id: string) {
    return await ApiClient.get<UserType>(`/api/admin/users/${id}`);
  }

  static async getPrimaryUserAuditLogs(id: string, params?: AuditLogsQueryInput) {
    return await ApiClient.get<PaginatedResponseType<AuditLogsType[]>>(`/api/admin/users/${id}/audit-logs`, params);
  }

  static async getDelegate(delegateId: string) {
    return await ApiClient.get<DelegateType>(`/api/admin/users/delegates/${delegateId}`);
  }

  // Primary user updates
  static async updatePrimaryUserDetails(id: string, data: AdminUpdateUserDetailsInput) {
    return await ApiClient.patch(`/api/admin/users/${id}/details`, data);
  }

  static async updatePrimaryUserSecurity(id: string, data: AdminUpdateSecurityInput) {
    return await ApiClient.patch(`/api/admin/users/${id}/security`, data);
  }

  static async updatePrimaryUserPreferences(id: string, data: AdminUpdatePreferencesInput) {
    return await ApiClient.patch(`/api/admin/users/${id}/preferences`, data);
  }

  static async restorePrimaryUserAccount(id: string) {
    return await ApiClient.post(`/api/admin/users/${id}/restore-account`);
  }

  static async deletePrimaryUserAccount(id: string) {
    return await ApiClient.post(`/api/admin/users/${id}/delete`, {});
  }

  // Delegate updates
  static async updateDelegateDetails(delegateId: string, data: AdminUpdateUserDetailsInput) {
    return await ApiClient.patch(`/api/admin/users/delegates/${delegateId}/details`, data);
  }

  static async updateDelegateSecurity(delegateId: string, data: AdminUpdateSecurityInput) {
    return await ApiClient.patch(`/api/admin/users/delegates/${delegateId}/security`, data);
  }

  static async updateDelegatePreferences(delegateId: string, data: AdminUpdatePreferencesInput) {
    return await ApiClient.patch(`/api/admin/users/delegates/${delegateId}/preferences`, data);
  }

  static async restoreDelegateAccount(delegateId: string) {
    return await ApiClient.post(`/api/admin/users/delegates/${delegateId}/restore-account`);
  }

  static async deleteDelegateAccount(delegateId: string) {
    return await ApiClient.post(`/api/admin/users/delegates/${delegateId}/delete`, {});
  }

  static async getAdminAuditLogs(params?: AuditLogsQueryInput) {
    return await ApiClient.get<PaginatedResponseType<AdminAuditLogType[]>>('/api/admin/audit-logs', params);
  }
}
