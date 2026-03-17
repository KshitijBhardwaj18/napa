import z from 'zod';
import { OwnershipTypeEnum, RealEstateAccountTypeEnum } from '../../enums';
import { baseDateSchema, optionalPositiveNumber, pastDateSchema } from '..';

export const RealEstateAccountSchema = z
  .object({
    subtype: z.nativeEnum(RealEstateAccountTypeEnum),
    ownershipType: z.nativeEnum(OwnershipTypeEnum),
    purchasePrice: z.coerce.number().min(1, 'Purchase price is required'),
    currentValue: optionalPositiveNumber(),
    annualPropertyTaxes: optionalPositiveNumber(),
    annualHOAFees: z.coerce.number().optional(),
    purchaseDate: pastDateSchema,
    lastAppraisalDate: pastDateSchema.optional(),
    propertyAddress: z.string().min(1, 'Property address is required'),
    // Rental property fields
    tenantName: z.string().optional(),
    monthlyRent: z.coerce.number().optional(),
    leaseStartDate: baseDateSchema.optional(),
    leaseEndDate: baseDateSchema.optional(),
    annualManagementFee: z.coerce.number().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.subtype === RealEstateAccountTypeEnum.RENTAL_PROPERTY) {
      if (!data.monthlyRent) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Monthly rent is required',
          path: ['monthlyRent'],
        });
      }

      if (!data.leaseStartDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Lease start date is required',
          path: ['leaseStartDate'],
        });
      }

      if (!data.leaseEndDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Lease end date is required',
          path: ['leaseEndDate'],
        });
      }
    }
  });
