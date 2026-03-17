import { ApiClient } from '@/lib/api-client';
import { AdminAuthContextType } from '@repo/shared-types/types';

export class AuthService {
  static async sendOtp(email: string) {
    return await ApiClient.post<{ message: string }>('/api/auth/admin/send-otp', { email });
  }

  static async verifyOtp(data: { email: string; otp: string }) {
    return await ApiClient.post<{ token: string; admin: AdminAuthContextType }>('/api/auth/admin/verify-otp', data);
  }

  static async me() {
    return await ApiClient.get<AdminAuthContextType>('/api/auth/admin/me');
  }
}
