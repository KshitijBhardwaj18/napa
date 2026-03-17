import { ApiClient } from '@/lib/api-client';
import { AuthenticationMethodEnum, DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import {
  DelegateInvitationInput,
  DelegateProfileInput,
  DelegateType,
  RegisterPasswordInput,
} from '@repo/shared-types/types';

export type CreateDelegateInput = DelegateInvitationInput & { permissionLevel: DelegatePermissionLevelEnum };

export class DelegateService {
  static async getDelegates() {
    return await ApiClient.get<DelegateType[]>('/api/delegates');
  }

  static async checkDuplicate(data: { email: string; phoneNumber: string; delegateId?: string }) {
    return await ApiClient.post('/api/delegates/check-duplicate', data);
  }

  static async createDelegate(delegate: CreateDelegateInput) {
    return await ApiClient.post('/api/delegates', delegate);
  }

  static async updateDelegate(delegateId: string, delegate: Partial<DelegateType>) {
    return await ApiClient.put(`/api/delegates/${delegateId}`, delegate);
  }

  static async revokeDelegate(delegateId: string) {
    return await ApiClient.delete(`/api/delegates/${delegateId}`);
  }

  // Invitation flow
  static async isInviteCodeValid(token: string) {
    return await ApiClient.get(`/api/delegates/invite/${token}`);
  }

  static async createProfile(profile: DelegateProfileInput & { token: string }) {
    return await ApiClient.post('/api/delegates/profile', profile);
  }

  static async createPassword(password: RegisterPasswordInput & { token: string }) {
    return await ApiClient.post('/api/delegates/password', password);
  }

  static async createMFA(data: { method: AuthenticationMethodEnum } & { token: string }) {
    return await ApiClient.post('/api/delegates/mfa', data);
  }

  static async verifyMFA(data: { code: string; method: AuthenticationMethodEnum; email: string }) {
    return await ApiClient.post('/api/delegates/mfa/verify', data);
  }
}
