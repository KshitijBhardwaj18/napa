import { enumToText } from 'src/common/utils/string';
import { FullAccount } from '../types';
import { AccountConnectionType, AccountHealthStatus, AccountSubtype, AccountType } from '@repo/db';

export const isAssetAccount = (account: FullAccount) => {
  if (
    account.type === AccountType.BANK ||
    account.type === AccountType.INVESTMENT ||
    account.type === AccountType.INVESTMENT_PRETAX ||
    account.type === AccountType.REAL_ESTATE ||
    account.type === AccountType.INSURANCE
  ) {
    return true;
  }
  return false;
};

export const isLiabilityAccount = (account: FullAccount) => {
  return account.type === AccountType.LIABILITY;
};

export const isUnhealthyAccount = (account: FullAccount) => {
  return (
    account.healthStatus === AccountHealthStatus.UNHEALTHY ||
    account.healthStatus === AccountHealthStatus.NEEDS_ATTENTION
  );
};

export const getAccountName = (account: FullAccount | undefined) => {
  if (!account) {
    return null;
  }
  if (account.type === AccountType.BANK) {
    return account.bankAccount?.accountName || account.plaidAccount?.accountName || '';
  } else if (account.type === AccountType.INVESTMENT) {
    return account.investmentAccount?.accountName || account.plaidAccount?.accountName || '';
  } else if (account.type === AccountType.INVESTMENT_PRETAX) {
    return account.investmentPreTaxAccount?.accountName || account.plaidAccount?.accountName || '';
  } else if (account.type === AccountType.LIABILITY) {
    return account.liabilityAccount?.accountName || account.plaidAccount?.accountName || '';
  } else if (account.type === AccountType.INSURANCE) {
    return account.lifeInsuranceAccount?.accountName || account.plaidAccount?.accountName || '';
  } else if (account.type === AccountType.REAL_ESTATE) {
    return enumToText(account.subtype, false);
  } else {
    return 'Manual Account';
  }
};

export const getInstitutionName = (account: FullAccount | undefined) => {
  if (!account) {
    return null;
  }
  if (account.type === AccountType.BANK) {
    return account.bankAccount?.institutionName || account.plaidAccount?.institutionName || '';
  } else if (account.type === AccountType.INVESTMENT) {
    return account.investmentAccount?.institutionName || account.plaidAccount?.institutionName || '';
  } else if (account.type === AccountType.INVESTMENT_PRETAX) {
    return account.investmentPreTaxAccount?.institutionName || account.plaidAccount?.institutionName || '';
  } else if (account.type === AccountType.LIABILITY) {
    return account.liabilityAccount?.institutionName || account.plaidAccount?.institutionName || '';
  } else if (account.type === AccountType.INSURANCE) {
    return account.lifeInsuranceAccount?.institutionName || account.plaidAccount?.institutionName || '';
  } else if (account.type === AccountType.REAL_ESTATE) {
    return 'Real Estate Account Institution';
  } else {
    return 'No Institution Name';
  }
};

export const getCurrentBalance = (account: FullAccount) => {
  if (account.type === AccountType.BANK) {
    return account.bankAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
  } else if (account.type === AccountType.INVESTMENT) {
    return account.investmentAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
  } else if (account.type === AccountType.INVESTMENT_PRETAX) {
    return account.investmentPreTaxAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
  } else if (account.type === AccountType.LIABILITY) {
    const balance = account.liabilityAccount?.currentBalance || account.plaidAccount?.currentBalance || 0;
    return balance > 0 ? -balance : balance;
  } else if (account.type === AccountType.INSURANCE) {
    return account.lifeInsuranceAccount?.cashValue || account.plaidAccount?.currentBalance || 0;
  } else if (account.type === AccountType.REAL_ESTATE) {
    return account.realEstateAccount?.currentValue || undefined;
  } else {
    return 0;
  }
};

export const getCurrency = (account: FullAccount) => {
  if (account.connectionType === AccountConnectionType.PLAID) {
    return account.plaidAccount?.currency || 'USD';
  } else {
    return 'USD';
  }
};
