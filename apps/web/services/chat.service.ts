import { ApiClient } from '@/lib/api-client';
import { ChatType } from '@repo/shared-types/types';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface GetChatsResponse {
  chats: ChatType[];
  pagination: PaginationMeta;
}

export interface GetChatsQueryDto extends Record<string, unknown> {
  page?: number;
  limit?: number;
  searchQuery?: string;
}

export class ChatService {
  static async createChat() {
    return await ApiClient.post<ChatType>('/api/chats');
  }

  static async getChatById(chatId: string) {
    return await ApiClient.get<ChatType>(`/api/chats/${chatId}`);
  }

  static async getChatWithMessages(chatId: string) {
    return await ApiClient.get<ChatType>(`/api/chats/${chatId}/messages`);
  }

  static async getChats(query?: GetChatsQueryDto) {
    return await ApiClient.get<GetChatsResponse>(`/api/chats`, query);
  }

  static async deleteChat(chatId: string) {
    return await ApiClient.delete(`/api/chats/${chatId}`);
  }

  static async updateChat(chatId: string, body: { title?: string; isPublic?: boolean }) {
    return await ApiClient.put(`/api/chats/${chatId}`, body);
  }

  static async getAIConfirmationStatus() {
    return await ApiClient.get<{ hasConfirmed: boolean }>('/api/chats/confirmation-status');
  }

  static async confirmAI() {
    return await ApiClient.post('/api/chats/confirm');
  }
}
