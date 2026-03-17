import { Alert } from '@repo/db';
import { AccountType } from './account.type';
import { TransactionType } from './transaction.type';

export type ResolutionNotesType = {
  notes: string;
  resolvedAt: string;
  isExpired: boolean;
};

export type AlertType = Alert & {
  resolutionNotes: ResolutionNotesType;
  account?: AccountType;
  transaction?: TransactionType;
};
