import { z } from 'zod';
import { LiabilityAccountTypeEnum, OwnershipTypeEnum } from '../../enums';
import { baseDateSchema } from '..';

export const BasicLiabilityAccountSchema = z.object({
  isPlaidAccount: z.boolean().optional(),
  subtype: z.nativeEnum(LiabilityAccountTypeEnum),
  accountName: z.string().min(1, 'Account name is required'),
  institutionName: z.string().min(1, 'Institution name is required'),
  currentBalance: z.coerce.number().min(0, 'Current balance is required'),
});
export const LiabilityAccountSchema = z
  .intersection(
    BasicLiabilityAccountSchema,
    z.object({
      accountNumber: z
        .string()
        .optional()
        .transform((val) => val?.replace(/[\s-]/g, '')),
      ownershipType: z.nativeEnum(OwnershipTypeEnum),
      creditLimit: z.coerce.number().min(0, 'Credit limit is required').optional(),
      expirationDate: baseDateSchema.optional(),
      purchaseAPR: z.coerce.number().optional(),
      cashAdvanceAPR: z.coerce.number().optional(),
      cashAdvanceLimit: z.coerce.number().optional(),
      nextPaymentDueDate: baseDateSchema
        .optional()
        .or(z.literal(''))
        .transform((val) => (val === '' ? undefined : val)),
      annualFee: z.coerce.number().optional(),
      lateFee: z.coerce.number().optional(),

      // mortgage specific
      originalLoanAmount: z.coerce.number().optional(),
      annualInterestRate: z.coerce.number().optional(),
      monthlyPayment: z.coerce.number().optional(),
      termInYears: z.coerce.number().optional(),
      propertyValue: z.coerce.number().optional(),
      escrowBalance: z.coerce.number().optional(),
      propertyAddress: z.string().optional(),
    })
  )
  .superRefine((data, ctx) => {
    if (!data.isPlaidAccount && data.accountNumber) {
      const val = data.accountNumber;

      if (!/^\d+$/.test(val)) {
        ctx.addIssue({
          path: ['accountNumber'],
          message: 'Account number must contain only digits',
          code: z.ZodIssueCode.custom,
        });
      }

      if (val.length < 14 || val.length > 19) {
        ctx.addIssue({
          path: ['accountNumber'],
          message: 'Account number must be between 14 and 19 digits',
          code: z.ZodIssueCode.custom,
        });
      }
    }

    // For non-Plaid accounts, enforce future date validation
    if (!data.isPlaidAccount) {
      if (!data.nextPaymentDueDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Next payment due date is required',
          path: ['nextPaymentDueDate'],
        });
      }
      if (data.nextPaymentDueDate && new Date(data.nextPaymentDueDate) < new Date()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Date must be in the future',
          path: ['nextPaymentDueDate'],
        });
      }

      if (data.expirationDate && new Date(data.expirationDate) < new Date()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Date must be in the future',
          path: ['expirationDate'],
        });
      }
    }

    if (data.subtype === LiabilityAccountTypeEnum.CREDIT_CARD) {
      if (!data.creditLimit) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Credit limit is required',
          path: ['creditLimit'],
        });
      }

      if (!data.expirationDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Expiration date is required',
          path: ['expirationDate'],
        });
      }
    }

    if (data.subtype === LiabilityAccountTypeEnum.MORTGAGE || data.subtype === LiabilityAccountTypeEnum.LOAN) {
      if (!data.isPlaidAccount && !data.originalLoanAmount) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Original loan amount is required',
          path: ['originalLoanAmount'],
        });
      }

      if (!data.isPlaidAccount && !data.annualInterestRate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Annual interest rate is required',
          path: ['annualInterestRate'],
        });
      }

      if (!data.isPlaidAccount && !data.monthlyPayment) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Monthly payment is required',
          path: ['monthlyPayment'],
        });
      }

      if (!data.isPlaidAccount && !data.nextPaymentDueDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Next payment due date is required',
          path: ['nextPaymentDueDate'],
        });
      }
    }

    if (data.subtype === LiabilityAccountTypeEnum.MORTGAGE) {
      if (!data.isPlaidAccount && !data.propertyAddress) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Property address is required',
          path: ['propertyAddress'],
        });
      }
    }

    if (data.subtype === LiabilityAccountTypeEnum.LOAN) {
      if (!data.isPlaidAccount && !data.termInYears) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Term (years) is required',
          path: ['termInYears'],
        });
      }
    }
  });
