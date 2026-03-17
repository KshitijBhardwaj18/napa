import z from 'zod';
import { LifeInsuranceAccountTypeEnum, OwnershipTypeEnum } from '../../enums';
import { baseDateSchema, pastDateSchema } from '..';

export const BasicLifeInsuranceAccountSchema = z.object({
  subtype: z.nativeEnum(LifeInsuranceAccountTypeEnum),
  accountName: z.string().min(1, 'Account name is required'),
  institutionName: z.string().min(1, 'Institution name is required'),
  policyNumber: z.string().min(1, 'Policy number is required'),
});

export const LifeInsuranceAccountSchema = BasicLifeInsuranceAccountSchema.extend({
  ownershipType: z.nativeEnum(OwnershipTypeEnum),
  beneficiaries: z.string().optional(),
  coverageAmount: z.coerce.number().min(1, 'Coverage amount is required'),
  cashValue: z.coerce.number().optional(),
  monthlyPremium: z.coerce.number().min(0, 'Monthly premium is required'),
  policyStartDate: pastDateSchema,
  policyEndDate: baseDateSchema.optional(),
  lastPremiumPaymentDate: pastDateSchema.optional(),
}).superRefine((data, ctx) => {
  if (data.subtype === LifeInsuranceAccountTypeEnum.TERM_LIFE) {
    if (!data.policyEndDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Policy end date is required',
        path: ['policyEndDate'],
      });
    }
  }
  if (data.subtype !== LifeInsuranceAccountTypeEnum.TERM_LIFE) {
    if (!data.cashValue) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Cash value is required',
        path: ['cashValue'],
      });
    }
  }
});
