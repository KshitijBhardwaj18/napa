import { Transaction } from '@repo/db';

/**
 * Gets the most accurate timestamp for a transaction
 * Prioritizes datetime over date for better chronological precision
 */
export function getTransactionDate(transaction: Transaction): Date {
  return transaction.datetime || transaction.date;
}

export function isCashWithdrawal(transaction: Transaction): boolean {
  const text =
    `${transaction.description || ''} ${transaction.merchantName || ''} ${transaction.paymentChannel || ''}`.toLowerCase();

  const cashWithdrawalKeywords = ['atm', 'cash withdrawal', 'cash'];

  return cashWithdrawalKeywords.some((k) => text.includes(k));
}

export function isEwalletTransaction(transaction: Transaction): boolean {
  const text =
    `${transaction.description || ''} ${transaction.merchantName || ''} ${transaction.paymentChannel || ''}`.toLowerCase();
  const ewalletKeywords = ['venmo', 'zelle', 'paypal', 'cashapp', 'apple pay', 'google pay'];

  return ewalletKeywords.some((k) => text.includes(k));
}

export function isOverdraftTransaction(transaction: Transaction): boolean {
  const text = `${transaction.description || ''} ${transaction.merchantName || ''}`.toLowerCase();

  const overdraftKeywords = ['overdraft', 'nsf', 'non sufficient funds', 'insufficient funds', 'overdraw', 'od fee'];

  const hasKeyword = overdraftKeywords.some((k) => text.includes(k));

  const isFeeLike = transaction.amount > 0 && transaction.amount <= 50;

  return hasKeyword && isFeeLike;
}

export function isFeeTransaction(transaction: Transaction): boolean {
  const text = `${transaction.description || ''} ${transaction.merchantName || ''}`.toLowerCase();

  const feeKeywords = [
    'late fee',
    'low balance',
    'maintenance fee',
    'overdraft fee',
    'nsf fee',
    'returned item',
    'penalty',
    'service charge',
  ];

  return feeKeywords.some((k) => text.includes(k));
}

export function isDiscretionaryTransaction(transaction: Transaction): boolean {
  const text =
    `${transaction.description || ''} ${transaction.merchantName || ''} ${transaction.category || ''}`.toLowerCase();

  // Define discretionary spending keywords
  const discretionaryKeywords = [
    'food',
    'drink',
    'dining',
    'restaurant',
    'cafe',
    'coffee',
    'bar',
    'pub',
    'entertainment',
    'movie',
    'theater',
    'concert',
    'game',
    'music',
    'streaming',
    'shopping',
    'retail',
    'mall',
    'store',
    'boutique',
    'fashion',
    'clothing',
    'hobby',
    'sport',
    'gym',
    'fitness',
    'recreation',
    'leisure',
    'travel',
    'vacation',
    'hotel',
    'amazon',
    'target',
    'walmart',
  ];

  return discretionaryKeywords.some((k) => text.includes(k));
}
