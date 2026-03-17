import {
  BankAccount,
  InvestmentPreTaxAccount,
  RealEstateAccount,
  InvestmentAccount,
  LiabilityAccount,
  LifeInsuranceAccount,
  AccountType,
} from '@repo/db';
import {
  BankAccountSubtype,
  InvestmentAccountSubtype,
  InvestmentPreTaxAccountSubtype,
  LiabilityAccountSubtype,
  LifeInsuranceAccountSubtype,
  RealEstateAccountSubtype,
} from './enums';
import { BANK_ACCOUNT_COMPLETENESS } from './bank-account.rules';
import { INVESTMENT_COMPLETENESS } from './investment.rules';
import { INVESTMENT_PRETAX_COMPLETENESS } from './investment-pretax.rules';
import { LIABILITIES_COMPLETENESS } from './liabilities.rules';
import { INSURANCE_COMPLETENESS } from './insurance.rules';
import { REAL_ESTATE_COMPLETENESS } from './real-estate.rules';

export type CompletenessRule<T> = {
  required: readonly (keyof T)[];
  optional?: readonly (keyof T)[];
  skipped?: readonly (keyof T)[];
  conditional?: Array<{
    when: (data: T) => boolean;
    required: readonly (keyof T)[];
  }>;
  weight?: Record<keyof T, number>;
};

export type AccountSubtypeKeyMap = {
  [AccountType.BANK]: BankAccountSubtype;
  [AccountType.INVESTMENT]: InvestmentAccountSubtype;
  [AccountType.LIABILITY]: LiabilityAccountSubtype;
  [AccountType.INSURANCE]: LifeInsuranceAccountSubtype;
  [AccountType.REAL_ESTATE]: RealEstateAccountSubtype;
  [AccountType.INVESTMENT_PRETAX]: InvestmentPreTaxAccountSubtype;
};

export type AccountModelKeyMap = {
  [AccountType.BANK]: BankAccount;
  [AccountType.INVESTMENT]: InvestmentAccount;
  [AccountType.LIABILITY]: LiabilityAccount;
  [AccountType.INSURANCE]: LifeInsuranceAccount;
  [AccountType.REAL_ESTATE]: RealEstateAccount;
  [AccountType.INVESTMENT_PRETAX]: InvestmentPreTaxAccount;
};
type AccountTypeKey = keyof AccountModelKeyMap;

export const COMPLETENESS_RULES: {
  [K in AccountTypeKey]: Record<Extract<AccountSubtypeKeyMap[K], string>, CompletenessRule<AccountModelKeyMap[K]>>;
} = {
  [AccountType.BANK]: BANK_ACCOUNT_COMPLETENESS,
  [AccountType.INVESTMENT]: INVESTMENT_COMPLETENESS,
  [AccountType.INVESTMENT_PRETAX]: INVESTMENT_PRETAX_COMPLETENESS,
  [AccountType.LIABILITY]: LIABILITIES_COMPLETENESS,
  [AccountType.INSURANCE]: INSURANCE_COMPLETENESS,
  [AccountType.REAL_ESTATE]: REAL_ESTATE_COMPLETENESS,
};
