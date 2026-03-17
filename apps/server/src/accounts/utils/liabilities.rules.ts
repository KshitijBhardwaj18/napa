import { LiabilityAccountSubtype } from './enums';
import { LiabilityAccount } from '@repo/db';
import { fieldsOf } from 'src/common/utils/string';
import { CompletenessRule } from './account-completeness.rules';

const liabilityAccountFields = fieldsOf<LiabilityAccount>();

export const LIABILITIES_COMPLETENESS: Record<LiabilityAccountSubtype, CompletenessRule<LiabilityAccount>> = {
  CREDIT_CARD: {
    required: liabilityAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'ownershipType',
      'creditLimit',
      'expirationDate',
      'nextPaymentDueDate',
    ]),
    optional: liabilityAccountFields(['annualFee', 'lateFee', 'purchaseAPR', 'cashAdvanceAPR', 'cashAdvanceLimit']),
    skipped: ['cashAdvanceAPR', 'cashAdvanceLimit'],
  },
  MORTGAGE: {
    required: liabilityAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'ownershipType',
      'originalLoanAmount',
      'annualInterestRate',
      'monthlyPayment',
      'nextPaymentDueDate',
      'propertyAddress',
    ]),
    optional: liabilityAccountFields(['propertyValue', 'escrowBalance', 'termInYears']),
  },
  LOAN: {
    required: liabilityAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'ownershipType',
      'originalLoanAmount',
      'annualInterestRate',
      'monthlyPayment',
      'nextPaymentDueDate',
      'termInYears',
    ]),
    optional: liabilityAccountFields([]),
  },
};
