import { ApiClient } from '@/lib/api-client';

export interface LatestDocumentVersionsResponse {
  termsAndConditionsId: string | null;
  privacyPolicyId: string | null;
}

export class DocumentsService {
  static async getLatestVersions() {
    return await ApiClient.get<LatestDocumentVersionsResponse>('/api/documents/latest');
  }
}
