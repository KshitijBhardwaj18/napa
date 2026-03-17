import { z } from 'zod';
import { InvestmentAccountTypeEnum, OwnershipTypeEnum } from '../../enums';

export const BasicInvestmentAccountSchema = z.object({
  subtype: z.nativeEnum(InvestmentAccountTypeEnum),
  accountName: z.string().min(1, 'Account name is required'),
  institutionName: z.string().min(1, 'Institution name is required'),
  currentBalance: z.coerce.number().min(0, 'Current balance is required'),
});

export const InvestmentAccountSchema = BasicInvestmentAccountSchema.extend({
  accountNumber: z.string().optional(),
  accountHolderName: z.string().min(1, 'Account holder name is required'),
  ownershipType: z.nativeEnum(OwnershipTypeEnum),
  jointAccountHolderName: z.string().optional(),
  beneficiaries: z.string().optional(),
  yearToDateReturn: z.coerce.number().optional(),
  managementFee: z.coerce.number().optional(),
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
});
