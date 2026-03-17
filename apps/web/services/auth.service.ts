import { ApiClient } from '@/lib/api-client';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';
import { ResetPasswordEmailInput, ResetPasswordInput, UserType } from '@repo/shared-types/types';
import {
  AuthContextType,
  LoginInput,
  RegisterEmailInput,
  RegisterPasswordInput,
  RegisterProfileInput,
  RegisterStep,
  RegisterVerifyInput,
} from '@repo/shared-types/types';

export interface LoginResponse {
  need2fa: boolean;
  method: AuthenticationMethodEnum;
  token?: string;
  user: UserType;
}

export class AuthService {
  static async verifyMFA(data: { code: string; method: AuthenticationMethodEnum; email: string }) {
    return await ApiClient.post<{ token: string }>('/api/auth/mfa/verify', data);
  }

  static async login(data: LoginInput) {
    return await ApiClient.post<LoginResponse>('/api/auth/login', data);
  }

  static async me() {
    return await ApiClient.get<AuthContextType>('/api/auth/me');
  }

  // All Reset Password APIs
  static async sendResetPasswordEmail(data: ResetPasswordEmailInput) {
    return await ApiClient.post('/api/auth/reset-password/email', data);
  }

  static async verifyResetPasswordToken(token: string) {
    return await ApiClient.post('/api/auth/reset-password/email/verify', { token });
  }

  static async resetPasswordByToken(data: ResetPasswordInput & { token: string }) {
    return await ApiClient.post('/api/auth/reset-password', data);
  }

  // All Register APIs
  static async sendOTPForEmail(data: RegisterEmailInput) {
    return await ApiClient.post<void>('/api/auth/register/email', data);
  }

  static async verifyOtpForEmail(data: RegisterVerifyInput & RegisterEmailInput) {
    return await ApiClient.post<{ step: RegisterStep; token: string; user: UserType }>(
      '/api/auth/register/email/verify',
      data,
    );
  }

  static async createPassword(data: RegisterPasswordInput & { token: string }) {
    return await ApiClient.post('/api/auth/register/password', data);
  }

  static async createProfile(data: RegisterProfileInput & { token: string }) {
    return await ApiClient.post('/api/auth/register/profile', data);
  }

  static async skipMFA(data: { token: string }) {
    return await ApiClient.post('/api/auth/register/mfa/skip', data);
  }

  static async createMFA(data: { method: AuthenticationMethodEnum } & { token: string }) {
    return await ApiClient.post('/api/auth/register/mfa', data);
  }
}
