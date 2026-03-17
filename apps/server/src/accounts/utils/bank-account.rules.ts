import { BankAccount, OwnershipType } from '@repo/db';
import { CompletenessRule } from './account-completeness.rules';
import { fieldsOf } from 'src/common/utils/string';
import { BankAccountSubtype } from './enums';

const bankAccountFields = fieldsOf<BankAccount>();

export const BANK_ACCOUNT_COMPLETENESS: Record<BankAccountSubtype, CompletenessRule<BankAccount>> = {
  CHECKING: {
    required: bankAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'institutionRoutingNumber',
      'accountHolderName',
      'ownershipType',
    ]),
    optional: bankAccountFields(['beneficiaries', 'interestRate', 'minimumBalance', 'lowBalanceFee', 'monthlyFee']),
    skipped: ['minimumBalance', 'lowBalanceFee', 'monthlyFee'],
    conditional: [
      {
        when: (data) => data.ownershipType === OwnershipType.JOINT,
        required: bankAccountFields(['jointAccountHolderName']),
      },
    ],
  },
  SAVINGS: {
    required: bankAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'institutionRoutingNumber',
      'accountHolderName',
      'ownershipType',
    ]),
    optional: bankAccountFields(['beneficiaries', 'interestRate', 'minimumBalance', 'lowBalanceFee', 'monthlyFee']),
    skipped: ['minimumBalance', 'lowBalanceFee', 'monthlyFee'],
    conditional: [
      {
        when: (data) => data.ownershipType === OwnershipType.JOINT,
        required: bankAccountFields(['jointAccountHolderName']),
      },
    ],
  },
  MONEY_MARKET: {
    required: bankAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'institutionRoutingNumber',
      'accountHolderName',
      'ownershipType',
    ]),
    optional: bankAccountFields(['beneficiaries', 'interestRate', 'minimumBalance', 'lowBalanceFee', 'monthlyFee']),
    skipped: ['minimumBalance', 'lowBalanceFee', 'monthlyFee'],
    conditional: [
      {
        when: (data) => data.ownershipType === OwnershipType.JOINT,
        required: bankAccountFields(['jointAccountHolderName']),
      },
    ],
  },
  CD: {
    required: bankAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'institutionRoutingNumber',
      'accountHolderName',
      'ownershipType',
    ]),
    optional: bankAccountFields([
      'beneficiaries',
      'interestRate',
      'monthlyFee',
      'maturityDate',
      'termInMonths',
      'autoRenewal',
    ]),
    skipped: ['monthlyFee'],
    conditional: [
      {
        when: (data) => data.ownershipType === OwnershipType.JOINT,
        required: bankAccountFields(['jointAccountHolderName']),
      },
    ],
  },
};
