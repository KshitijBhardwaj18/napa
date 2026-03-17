import { ApiClient } from '@/lib/api-client';
import { CreateResourceInput, ResourceType } from '@repo/shared-types/types';

export class ResourcesService {
  static async getResources() {
    return ApiClient.get<ResourceType[]>('/api/admin/resources');
  }

  static async createResource(data: CreateResourceInput | FormData) {
    return ApiClient.post('/api/admin/resources', data);
  }

  static async updateResource(resourceId: string, data: Partial<CreateResourceInput> | FormData) {
    return ApiClient.patch(`/api/admin/resources/${resourceId}`, data);
  }

  static async deleteResource(resourceId: string) {
    return ApiClient.delete(`/api/admin/resources/${resourceId}`);
  }
}
