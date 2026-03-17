import { ApiClient } from '@/lib/api-client';
import { UserMetadataType } from '@repo/shared-types/types';

export class UsersService {
  // User metadata / preferences endpoints
  static async getMetadata() {
    return await ApiClient.get<UserMetadataType>('/api/user/preferences');
  }

  static async updateMetadata(data: Partial<UserMetadataType>) {
    return await ApiClient.patch('/api/user/preferences', data);
  }

  static async acceptDocuments() {
    return await ApiClient.post('/api/user/documents/accept');
  }

  static async getAcceptedDocumentsStatus() {
    return await ApiClient.get<{ hasAcceptedDocuments: boolean; hasPriorAcceptance: boolean }>(
      '/api/user/documents/status',
    );
  }
}
