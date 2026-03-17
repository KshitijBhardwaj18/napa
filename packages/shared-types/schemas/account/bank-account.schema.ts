import { z } from 'zod';
import { BankAccountTypeEnum, OwnershipTypeEnum } from '../../enums';
import { baseDateSchema } from '..';

export const BasicBankAccountSchema = z.object({
  subtype: z.nativeEnum(BankAccountTypeEnum),
  accountName: z.string().min(1, 'Account name is required'),
  institutionName: z.string().min(1, 'Institution name is required'),
  currentBalance: z.coerce.number().min(0, 'Current balance is required'),
});

export const BankAccountSchema = BasicBankAccountSchema.extend({
  accountNumber: z.string().optional(),
  institutionRoutingNumber: z
    .string()
    .transform((val) => (val === '' ? undefined : val))
    .optional()
    .refine((val) => val === undefined || /^\d{9}$/.test(val), {
      message: 'Must be exactly 9 digit number',
    }),
  accountHolderName: z.string().min(1, 'Account holder name is required'),
  ownershipType: z.nativeEnum(OwnershipTypeEnum),
  jointAccountHolderName: z.string().optional(),
  beneficiaries: z.string().optional(),
  interestRate: z.coerce.number().optional(),
  minimumBalance: z.coerce.number().optional(),
  lowBalanceFee: z.coerce.number().optional(),
  monthlyFee: z.coerce.number().optional(),
  maturityDate: baseDateSchema.optional(),
  termInMonths: z.coerce.number().optional(),
  autoRenewal: z.boolean().optional(),
}).superRefine((data, ctx) => {
  if (
    data.ownershipType === OwnershipTypeEnum.JOINT &&
    (!data.jointAccountHolderName || data.jointAccountHolderName.trim() === '')
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Joint account holder name is required',
      path: ['jointAccountHolderName'],
    });
  }

  if (data.subtype === BankAccountTypeEnum.CD) {
    if (!data.maturityDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Maturity date is required',
        path: ['maturityDate'],
      });
    }
  }
});
