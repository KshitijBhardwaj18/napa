import { ApiClient } from '@/lib/api-client';
import { ResourceType } from '@repo/shared-types/types';

export class ResourceService {
  static async getResources() {
    return await ApiClient.get<ResourceType[]>('/api/resources');
  }
}
