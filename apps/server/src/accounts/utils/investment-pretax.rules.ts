import { fieldsOf } from 'src/common/utils/string';
import { CompletenessRule } from './account-completeness.rules';
import { InvestmentPreTaxAccountSubtype } from './enums';
import { InvestmentPreTaxAccount } from '@repo/db';

const investmentPreTaxAccountFields = fieldsOf<InvestmentPreTaxAccount>();

export const INVESTMENT_PRETAX_COMPLETENESS: Record<
  InvestmentPreTaxAccountSubtype,
  CompletenessRule<InvestmentPreTaxAccount>
> = {
  K_401: {
    required: investmentPreTaxAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'ownershipType',
      'employerOrPlanSponsor',
    ]),
    optional: investmentPreTaxAccountFields(['rmdStatus', 'beneficiaries', 'vestingStatus']),
  },
  B_403: {
    required: investmentPreTaxAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'ownershipType',
      'employerOrPlanSponsor',
    ]),
    optional: investmentPreTaxAccountFields(['rmdStatus', 'beneficiaries']),
  },
  B_457: {
    required: investmentPreTaxAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'ownershipType',
      'employerOrPlanSponsor',
    ]),
    optional: investmentPreTaxAccountFields(['rmdStatus', 'beneficiaries', 'penaltyExemptionEligibility']),
  },
  TRADITIONAL_IRA: {
    required: investmentPreTaxAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'ownershipType',
    ]),
    optional: investmentPreTaxAccountFields(['rmdStatus', 'beneficiaries', 'lastContributionDate', 'contributionType']),
  },
  ROTH_IRA: {
    required: investmentPreTaxAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'ownershipType',
      'annualEmployerMatchRate',
      'annualContributionLimit',
      'currentYearContributons',
      'expectedRetirementDate',
      'vestingSchedule',
    ]),
    optional: investmentPreTaxAccountFields(['rmdStatus', 'beneficiaries', 'employerMatchRate']),
  },
  SEP_IRA: {
    required: investmentPreTaxAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'ownershipType',
    ]),
    optional: investmentPreTaxAccountFields(['rmdStatus', 'beneficiaries', 'employerContributionRate']),
  },
  SIMPLE_IRA: {
    required: investmentPreTaxAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'ownershipType',
    ]),
    optional: investmentPreTaxAccountFields([
      'rmdStatus',
      'beneficiaries',
      'employerMatchRate',
      'contributionDeadlines',
    ]),
  },
};
