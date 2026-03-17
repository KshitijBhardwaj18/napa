import { CompletenessRule } from './account-completeness.rules';
import { RealEstateAccountSubtype } from './enums';
import { RealEstateAccount } from '@repo/db';
import { fieldsOf } from 'src/common/utils/string';

const realEstateAccountFields = fieldsOf<RealEstateAccount>();

export const REAL_ESTATE_COMPLETENESS: Record<RealEstateAccountSubtype, CompletenessRule<RealEstateAccount>> = {
  RENTAL_PROPERTY: {
    required: realEstateAccountFields([
      'ownershipType',
      'purchasePrice',
      'purchaseDate',
      'propertyAddress',
      'monthlyRent',
      'leaseStartDate',
      'leaseEndDate',
    ]),
    optional: realEstateAccountFields([
      'currentValue',
      'annualPropertyTaxes',
      'annualHOAFees',
      'lastAppraisalDate',
      'tenantName',
      'annualManagementFee',
    ]),
    skipped: ['annualHOAFees', 'annualManagementFee'],
  },
  PRIMARY_RESIDENCE: {
    required: realEstateAccountFields(['ownershipType', 'purchasePrice', 'purchaseDate', 'propertyAddress']),
    optional: realEstateAccountFields(['currentValue', 'annualPropertyTaxes', 'annualHOAFees', 'lastAppraisalDate']),
    skipped: ['annualHOAFees'],
  },
};
