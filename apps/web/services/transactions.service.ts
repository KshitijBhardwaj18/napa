import { ApiClient } from '@/lib/api-client';
import {
  AccountTransactionFiltersInput,
  SyncTransactionsResult,
  TransactionType,
  CreateTransactionInput,
  PaginatedResponseType,
  PaginationParamsInput,
} from '@repo/shared-types/types';

export class TransactionsService {
  static async getTransactions(filters: AccountTransactionFiltersInput & PaginationParamsInput) {
    return await ApiClient.get<PaginatedResponseType<TransactionType[]>>('/api/transactions', filters);
  }

  static async createTransaction(createTransactionInput: CreateTransactionInput) {
    return await ApiClient.post<TransactionType>('/api/transactions', createTransactionInput);
  }

  static async getCategories() {
    return await ApiClient.get<{ category: string; _count: number }[]>('/api/transactions/categories');
  }

  static async syncTransactions() {
    return await ApiClient.post<SyncTransactionsResult>('/api/transactions/sync');
  }
}
