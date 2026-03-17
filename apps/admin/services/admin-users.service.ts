import { ApiClient } from '@/lib/api-client';
import {
  AdminUserType,
  AdminUserListQueryInput,
  CreateAdminInput,
  PaginatedResponseType,
} from '@repo/shared-types/types';

export class AdminUsersManagementService {
  static async getAllAdminUsers(params?: AdminUserListQueryInput) {
    return ApiClient.get<PaginatedResponseType<AdminUserType[]>>('/api/admin/admin-users', params);
  }

  static async createAdminUser(data: CreateAdminInput) {
    return ApiClient.post('/api/admin/admin-users/create', data);
  }

  static async updateAdminUser(id: string, data: Partial<CreateAdminInput>) {
    return ApiClient.patch(`/api/admin/admin-users/${id}`, data);
  }

  static async deleteAdminUser(id: string) {
    return ApiClient.delete(`/api/admin/admin-users/${id}`);
  }
}
