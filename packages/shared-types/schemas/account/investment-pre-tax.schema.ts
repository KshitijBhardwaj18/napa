import { z } from 'zod';
import {
  ContributionTypeEnum,
  EmployerMatchRateEnum,
  ExployerContributionRateEnum,
  InvestmentPreTaxAccountTypeEnum,
  OwnershipTypeEnum,
  PenaltyExemptionEligibilityEnum,
  RMDStatusEnum,
  VestingStatusEnum,
} from '../../enums';
import { baseDateSchema } from '..';

export const BasicInvestmentPreTaxAccountSchema = z.object({
  subtype: z.nativeEnum(InvestmentPreTaxAccountTypeEnum),
  accountName: z.string().min(1, 'Account name is required'),
  institutionName: z.string().min(1, 'Institution name is required'),
  currentBalance: z.coerce.number().min(0, 'Current balance is required'),
  rmdStatus: z.nativeEnum(RMDStatusEnum).optional(),
});

export const InvestmentPreTaxAccountSchema = BasicInvestmentPreTaxAccountSchema.extend({
  accountNumber: z.string().optional(),
  ownershipType: z.nativeEnum(OwnershipTypeEnum),
  beneficiaries: z.string().optional(),
  employerOrPlanSponsor: z.string().optional(),
  vestingStatus: z.nativeEnum(VestingStatusEnum).optional(),

  // Traditional IRA Specific
  lastContributionDate: baseDateSchema.optional(),
  contributionType: z.nativeEnum(ContributionTypeEnum).optional(),

  // Roth IRA Specific
  annualEmployerMatchRate: z.coerce.number().optional(),
  employerMatchRate: z.nativeEnum(EmployerMatchRateEnum).optional(),
  annualContributionLimit: z.coerce.number().optional(),
  currentYearContributons: z.coerce.number().optional(),
  expectedRetirementDate: baseDateSchema.optional(),
  vestingSchedule: z.string().optional(),

  // 457b Specific
  penaltyExemptionEligibility: z.nativeEnum(PenaltyExemptionEligibilityEnum).optional(),

  // SEP IRA Specific
  employerContributionRate: z.nativeEnum(ExployerContributionRateEnum).optional(),

  // SIMPLE IRA Specific
  contributionDeadlines: baseDateSchema.optional(),
}).superRefine((data, ctx) => {
  if (
    data.subtype === InvestmentPreTaxAccountTypeEnum.B_457 ||
    data.subtype === InvestmentPreTaxAccountTypeEnum.B_403 ||
    data.subtype === InvestmentPreTaxAccountTypeEnum.K_401
  ) {
    if (!data.employerOrPlanSponsor) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Employer/Plan sponsor is required',
        path: ['employerOrPlanSponsor'],
      });
    }
  }

  if (data.subtype === InvestmentPreTaxAccountTypeEnum.ROTH_IRA) {
    if (!data.annualEmployerMatchRate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Annual employer match rate is required',
        path: ['annualEmployerMatchRate'],
      });
    }

    if (!data.annualContributionLimit) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Annual contribution limit is required',
        path: ['annualContributionLimit'],
      });
    }

    if (!data.currentYearContributons) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Current year contributons is required',
        path: ['currentYearContributons'],
      });
    }

    if (!data.expectedRetirementDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Expected retirement date is required',
        path: ['expectedRetirementDate'],
      });
    }

    if (!data.vestingSchedule) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Vesting schedule is required',
        path: ['vestingSchedule'],
      });
    }
  }
});
