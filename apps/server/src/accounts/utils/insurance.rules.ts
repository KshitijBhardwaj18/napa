import { LifeInsuranceAccount } from '@repo/db';
import { CompletenessRule } from './account-completeness.rules';
import { LifeInsuranceAccountSubtype } from './enums';
import { fieldsOf } from 'src/common/utils/string';

const insuranceAccountFields = fieldsOf<LifeInsuranceAccount>();

export const INSURANCE_COMPLETENESS: Record<LifeInsuranceAccountSubtype, CompletenessRule<LifeInsuranceAccount>> = {
  TERM_LIFE: {
    required: insuranceAccountFields([
      'accountName',
      'institutionName',
      'policyNumber',
      'ownershipType',
      'coverageAmount',
      'monthlyPremium',
      'policyStartDate',
      'policyEndDate',
    ]),
    optional: insuranceAccountFields(['beneficiaries', 'lastPremiumPaymentDate']),
  },
  WHOLE_LIFE: {
    required: insuranceAccountFields([
      'accountName',
      'institutionName',
      'policyNumber',
      'ownershipType',
      'coverageAmount',
      'cashValue',
      'monthlyPremium',
      'policyStartDate',
    ]),
    optional: insuranceAccountFields(['beneficiaries', 'lastPremiumPaymentDate']),
  },
  UNIVERSAL_LIFE: {
    required: insuranceAccountFields([
      'accountName',
      'institutionName',
      'policyNumber',
      'ownershipType',
      'coverageAmount',
      'cashValue',
      'monthlyPremium',
      'policyStartDate',
    ]),
    optional: insuranceAccountFields(['beneficiaries', 'lastPremiumPaymentDate']),
  },
  VARIABLE_LIFE: {
    required: insuranceAccountFields([
      'accountName',
      'institutionName',
      'policyNumber',
      'ownershipType',
      'coverageAmount',
      'cashValue',
      'monthlyPremium',
      'policyStartDate',
    ]),
    optional: insuranceAccountFields(['beneficiaries', 'lastPremiumPaymentDate']),
  },
};
