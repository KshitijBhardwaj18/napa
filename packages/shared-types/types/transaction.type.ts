import { Transaction } from '@repo/db';
import { AccountType } from './account.type';
import { CreateTransactionSchema } from '../schemas';
import { z } from 'zod';
import { AlertType } from './alert.type';

export type TransactionType = Transaction & {
  account: AccountType;
  alerts: AlertType[];
};

export type CreateTransactionInput = z.infer<typeof CreateTransactionSchema>;

export interface SyncTransactionsResult {
  totalTransactionsSynced: number;
  success: boolean;
  message: string;
}

export interface SyncTransactionsItemResult {
  success: boolean;
  plaidItemId: string;
  transactionsSynced: number;
  transactionsAdded: number;
  transactionsModified: number;
  transactionsDeleted: number;
}
