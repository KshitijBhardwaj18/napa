import { ApiClient } from '@/lib/api-client';
import { AuthenticationMethodEnum, PasswordStrengthEnum } from '@repo/shared-types/enums';
import {
  RegisterPasswordInput,
  UserType,
  DelegateType,
  PaginatedResponseType,
  AuditLogsType,
  AuditLogsQueryInput,
} from '@repo/shared-types/types';
import {
  UserProfileUpdateInput,
  ProfileChangeHistoryType,
  NotificationPreferencesType,
  ChangePasswordInput,
  ValidatePasswordInput,
  VerifyUserDeletionOTPInput,
} from '@repo/shared-types/types';

export interface TwoFactorAuthStatusResponse {
  twoFactorEnabled: boolean;
  twoFactorMethod: AuthenticationMethodEnum | null;
  passwordStrength: PasswordStrengthEnum | null;
}

export class SettingsService {
  // Profile related endpoints
  static async getProfile() {
    return await ApiClient.get<UserType>('/api/settings/profile');
  }

  static async getDelegateProfile() {
    return await ApiClient.get<DelegateType>('/api/settings/delegate-profile');
  }

  static async updateProfile(data: Partial<UserProfileUpdateInput>) {
    return await ApiClient.patch('/api/settings/profile', data);
  }

  static async getChangeHistory() {
    return await ApiClient.get<ProfileChangeHistoryType[]>('/api/settings/profile/change-history');
  }

  // Notification preferences related endpoints
  static async getNotificationPreferences() {
    return await ApiClient.get<NotificationPreferencesType>('/api/settings/notification-preferences');
  }

  static async updateNotificationPreferences(data: Partial<NotificationPreferencesType>) {
    return await ApiClient.patch('/api/settings/notification-preferences', data);
  }

  // Phone change related endpoints
  static async verifyPasswordForPhoneChange(password: string) {
    return await ApiClient.post('/api/settings/phone/change/verify-password', { password });
  }

  static async validatePhoneForChange(newPhoneNumber: string) {
    return await ApiClient.post('/api/settings/phone/change/validate', { newPhoneNumber });
  }

  static async verifyPhoneChange(data: { otp: string; newPhoneNumber: string }) {
    return await ApiClient.post('/api/settings/phone/change/verify', data);
  }

  static async changePassword(data: ChangePasswordInput) {
    return await ApiClient.post('/api/settings/password/change', data);
  }

  // Password reset related endpoints
  static async sendPasswordResetOTP() {
    return await ApiClient.post('/api/settings/password/reset/otp');
  }

  static async verifyPasswordResetOTP(otp: string) {
    return await ApiClient.post<{ token: string }>('/api/settings/password/reset/otp/verify', { otp });
  }

  static async resetPasswordAfterOTP(data: RegisterPasswordInput & { token: string }) {
    return await ApiClient.post('/api/settings/password/reset/complete', data);
  }

  // Two-factor authentication related endpoints
  static async get2FAStatus() {
    return await ApiClient.get<TwoFactorAuthStatusResponse>('/api/settings/2fa/status');
  }

  static async toggle2FA() {
    return await ApiClient.post('/api/settings/2fa/toggle');
  }

  static async sendActivationOTP(method: AuthenticationMethodEnum) {
    return await ApiClient.post('/api/settings/2fa/send-activation-otp', { method });
  }

  static async verifyAndActivate2FA(data: { otp: string; method: AuthenticationMethodEnum }) {
    return await ApiClient.post('/api/settings/2fa/verify-activation', data);
  }

  // Audit logs related endpoints
  static async getAuditLogs(params?: AuditLogsQueryInput) {
    return await ApiClient.get<PaginatedResponseType<AuditLogsType[]>>('/api/settings/audit-logs', params);
  }

  // User deletion related endpoints
  static async verifyPasswordForDeletion(data: ValidatePasswordInput) {
    return await ApiClient.post<{ token: string }>('/api/settings/user/delete/verify-password', data);
  }

  static async verifyAccountDeletionOTP(data: VerifyUserDeletionOTPInput) {
    return await ApiClient.post('/api/settings/user/delete/verify-otp', data);
  }
}
