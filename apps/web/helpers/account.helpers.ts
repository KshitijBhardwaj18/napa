import { accountTypeGroups } from '@/constants/mapping';
import { enumToText } from '@/utils';
import {
  AccountTypeEnum,
  AccountConnectionTypeEnum,
  OwnershipTypeEnum,
  LiabilityAccountTypeEnum,
} from '@repo/shared-types/enums';
import { AccountType } from '@repo/shared-types/types';

export const getAccountType = (account: AccountType) => {
  return accountTypeGroups.find((group) => group.value === account.type)?.label;
};

export const getAccountSubtype = (account: AccountType) => {
  return accountTypeGroups
    .find((group) => group.value === account.type)
    ?.types.find((type) => type.value === account.subtype)?.label;
};

export const getAccountTitle = (account: AccountType | undefined) => {
  if (!account) {
    return null;
  }
  if (account.type === AccountTypeEnum.BANK) {
    return account.bankAccount?.accountName || account.plaidAccount?.accountName || '';
  } else if (account.type === AccountTypeEnum.INVESTMENT) {
    return account.investmentAccount?.accountName || account.plaidAccount?.accountName || '';
  } else if (account.type === AccountTypeEnum.INVESTMENT_PRETAX) {
    return account.investmentPreTaxAccount?.accountName || account.plaidAccount?.accountName || '';
  } else if (account.type === AccountTypeEnum.LIABILITY) {
    return account.liabilityAccount?.accountName || account.plaidAccount?.accountName || '';
  } else if (account.type === AccountTypeEnum.INSURANCE) {
    return account.lifeInsuranceAccount?.accountName || account.plaidAccount?.accountName || '';
  } else if (account.type === AccountTypeEnum.REAL_ESTATE) {
    return enumToText(account.subtype, false);
  } else {
    return 'Manual Account';
  }
};

export const getInstitutionName = (account: AccountType | undefined) => {
  if (!account) {
    return null;
  }
  if (account.type === AccountTypeEnum.BANK) {
    return account.bankAccount?.institutionName || account.plaidAccount?.institutionName || '';
  } else if (account.type === AccountTypeEnum.INVESTMENT) {
    return account.investmentAccount?.institutionName || account.plaidAccount?.institutionName || '';
  } else if (account.type === AccountTypeEnum.INVESTMENT_PRETAX) {
    return account.investmentPreTaxAccount?.institutionName || account.plaidAccount?.institutionName || '';
  } else if (account.type === AccountTypeEnum.LIABILITY) {
    return account.liabilityAccount?.institutionName || account.plaidAccount?.institutionName || '';
  } else if (account.type === AccountTypeEnum.INSURANCE) {
    return account.lifeInsuranceAccount?.institutionName || account.plaidAccount?.institutionName || '';
  } else if (account.type === AccountTypeEnum.REAL_ESTATE) {
    return 'Real Estate Account Institution';
  } else {
    return 'No Institution Name';
  }
};

export const getCurrentBalance = (account: AccountType) => {
  if (account.type === AccountTypeEnum.BANK) {
    return account.bankAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
  } else if (account.type === AccountTypeEnum.INVESTMENT) {
    return account.investmentAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
  } else if (account.type === AccountTypeEnum.INVESTMENT_PRETAX) {
    return account.investmentPreTaxAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
  } else if (account.type === AccountTypeEnum.LIABILITY) {
    const balance = account.liabilityAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
    return balance > 0 ? -balance : balance;
  } else if (account.type === AccountTypeEnum.INSURANCE) {
    return account.lifeInsuranceAccount?.cashValue || account.plaidAccount?.currentBalance || 0;
  } else if (account.type === AccountTypeEnum.REAL_ESTATE) {
    return account.realEstateAccount?.currentValue || undefined;
  } else {
    return 0;
  }
};

export const getRealEstateCurrentValue = (account: AccountType) => {
  if (account.type === AccountTypeEnum.REAL_ESTATE) {
    return account.realEstateAccount?.currentValue || account.realEstateAccount?.purchasePrice || undefined;
  } else {
    return undefined;
  }
};

export const getOwnershipType = (account: AccountType) => {
  if (account.type === AccountTypeEnum.BANK) {
    return account.bankAccount?.ownershipType || undefined;
  } else if (account.type === AccountTypeEnum.INVESTMENT) {
    return account.investmentAccount?.ownershipType || undefined;
  } else if (account.type === AccountTypeEnum.INVESTMENT_PRETAX) {
    return account.investmentPreTaxAccount?.ownershipType || undefined;
  } else if (account.type === AccountTypeEnum.LIABILITY) {
    return account.liabilityAccount?.ownershipType || undefined;
  } else if (account.type === AccountTypeEnum.INSURANCE) {
    return account.lifeInsuranceAccount?.ownershipType || undefined;
  } else if (account.type === AccountTypeEnum.REAL_ESTATE) {
    return account.realEstateAccount?.ownershipType || undefined;
  } else {
    return OwnershipTypeEnum.INDIVIDUAL;
  }
};

export const getJointAccountHolderName = (account: AccountType) => {
  if (account.type === AccountTypeEnum.BANK) {
    return account.bankAccount?.jointAccountHolderName || undefined;
  } else if (account.type === AccountTypeEnum.INVESTMENT) {
    return account.investmentAccount?.jointAccountHolderName || undefined;
  } else {
    return null;
  }
};

export const getBeneficiaries = (account: AccountType) => {
  if (account.type === AccountTypeEnum.BANK) {
    return account.bankAccount?.beneficiaries || undefined;
  } else if (account.type === AccountTypeEnum.INVESTMENT) {
    return account.investmentAccount?.beneficiaries || undefined;
  } else if (account.type === AccountTypeEnum.INVESTMENT_PRETAX) {
    return account.investmentPreTaxAccount?.beneficiaries || undefined;
  } else if (account.type === AccountTypeEnum.INSURANCE) {
    return account.lifeInsuranceAccount?.beneficiaries || undefined;
  } else {
    return null;
  }
};

export const getPurchasePrice = (account: AccountType) => {
  if (account.type === AccountTypeEnum.REAL_ESTATE) {
    return account.realEstateAccount?.purchasePrice || undefined;
  } else {
    return undefined;
  }
};

export const getCoverageAmount = (account: AccountType) => {
  if (account.type === AccountTypeEnum.INSURANCE) {
    return account.lifeInsuranceAccount?.coverageAmount || undefined;
  } else {
    return undefined;
  }
};

export const getCashValue = (account: AccountType) => {
  if (account.type === AccountTypeEnum.INSURANCE) {
    return account.lifeInsuranceAccount?.cashValue || undefined;
  } else {
    return undefined;
  }
};

export const getCurrency = (account: AccountType) => {
  if (account.connectionType === AccountConnectionTypeEnum.PLAID) {
    return account.plaidAccount?.currency || 'USD';
  } else {
    return 'USD';
  }
};
