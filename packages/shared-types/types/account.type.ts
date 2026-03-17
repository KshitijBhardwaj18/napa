import {
  Account,
  BankAccount,
  InvestmentAccount,
  InvestmentPreTaxAccount,
  LiabilityAccount,
  LifeInsuranceAccount,
  PlaidAccount,
  PlaidItem,
  RealEstateAccount,
} from '@repo/db';
import {
  BankAccountSchema,
  BasicBankAccountSchema,
  InvestmentAccountSchema,
  BasicInvestmentAccountSchema,
  InvestmentPreTaxAccountSchema,
  BasicInvestmentPreTaxAccountSchema,
  BasicLiabilityAccountSchema,
  LiabilityAccountSchema,
  RealEstateAccountSchema,
  LifeInsuranceAccountSchema,
  BasicLifeInsuranceAccountSchema,
} from '../schemas';
import { z } from 'zod';

export type PlaidAccountType = PlaidAccount & {
  account: Account;
  plaidItem: PlaidItem;
};

export type AccountType = Account & {
  plaidAccount?: PlaidAccountType;
  bankAccount?: BankAccount;
  investmentAccount?: InvestmentAccount;
  investmentPreTaxAccount?: InvestmentPreTaxAccount;
  liabilityAccount?: LiabilityAccount;
  lifeInsuranceAccount?: LifeInsuranceAccount;
  realEstateAccount?: RealEstateAccount;
};

export type BasicBankAccountInput = z.infer<typeof BasicBankAccountSchema>;
export type BankAccountInput = z.infer<typeof BankAccountSchema>;

export type BasicInvestmentAccountInput = z.infer<typeof BasicInvestmentAccountSchema>;
export type InvestmentAccountInput = z.infer<typeof InvestmentAccountSchema>;

export type BasicInvestmentPreTaxAccountInput = z.infer<typeof BasicInvestmentPreTaxAccountSchema>;
export type InvestmentPreTaxAccountInput = z.infer<typeof InvestmentPreTaxAccountSchema>;

export type BasicLiabilityAccountInput = z.infer<typeof BasicLiabilityAccountSchema>;
export type LiabilityAccountInput = z.infer<typeof LiabilityAccountSchema>;

export type RealEstateAccountInput = z.infer<typeof RealEstateAccountSchema>;

export type BasicLifeInsuranceAccountInput = z.infer<typeof BasicLifeInsuranceAccountSchema>;
export type LifeInsuranceAccountInput = z.infer<typeof LifeInsuranceAccountSchema>;
