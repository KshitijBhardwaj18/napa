import { CompletenessRule } from './account-completeness.rules';
import { InvestmentAccountSubtype } from './enums';
import { InvestmentAccount, OwnershipType } from '@repo/db';
import { fieldsOf } from 'src/common/utils/string';

const investmentAccountFields = fieldsOf<InvestmentAccount>();

export const INVESTMENT_COMPLETENESS: Record<InvestmentAccountSubtype, CompletenessRule<InvestmentAccount>> = {
  SECURITIES: {
    required: investmentAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'accountHolderName',
      'ownershipType',
    ]),
    optional: investmentAccountFields(['beneficiaries', 'yearToDateReturn', 'managementFee']),
    skipped: ['managementFee'],
    conditional: [
      {
        when: (data) => data.ownershipType === OwnershipType.JOINT,
        required: investmentAccountFields(['jointAccountHolderName']),
      },
    ],
  },
  CRYPTO: {
    required: investmentAccountFields([
      'accountName',
      'institutionName',
      'accountNumber',
      'currentBalance',
      'accountHolderName',
      'ownershipType',
    ]),
    optional: investmentAccountFields(['beneficiaries', 'yearToDateReturn', 'managementFee']),
    skipped: ['managementFee'],
    conditional: [
      {
        when: (data) => data.ownershipType === OwnershipType.JOINT,
        required: investmentAccountFields(['jointAccountHolderName']),
      },
    ],
  },
};
