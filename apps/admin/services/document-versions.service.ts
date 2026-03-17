import { ApiClient } from '@/lib/api-client';
import { CreateDocumentVersionInput, DocumentVersionType } from '@repo/shared-types/types';
import { DocumentTypeEnum } from '@repo/shared-types/enums';

export class DocumentVersionsService {
  static async create(data: CreateDocumentVersionInput | FormData) {
    return await ApiClient.post('/api/documents', data);
  }

  static async getAll(documentType?: DocumentTypeEnum) {
    const params = documentType ? { documentType } : undefined;
    return await ApiClient.get<DocumentVersionType[]>('/api/documents', params);
  }

  static async update(documentId: string, data: Partial<CreateDocumentVersionInput> | FormData) {
    return await ApiClient.patch(`/api/documents/${documentId}`, data);
  }

  static async delete(documentId: string) {
    return await ApiClient.delete(`/api/documents/${documentId}`);
  }
}
