import { z } from 'zod';

// Time validation regex for 24-hour format (HH:mm)
const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;

export const CreateTransactionSchema = z.object({
  accountId: z.string().min(1, 'Account is required'),
  amount: z.coerce.number(),
  date: z.string().min(1, 'Transaction date is required'),
  time: z.string().regex(timeRegex, 'Time must be in HH:mm format (24-hour)').optional(),
  merchantName: z.string().min(1, 'Merchant name is required'),
  description: z.string().optional(),
  state: z.string().min(1, 'State is required'),
  paymentChannel: z.string().min(1, 'Payment channel is required'),
  category: z.string().optional(),
});
