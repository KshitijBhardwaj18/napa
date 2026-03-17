import {
  Account,
  BankAccount,
  InvestmentAccount,
  InvestmentPreTaxAccount,
  LiabilityAccount,
  LifeInsuranceAccount,
  RealEstateAccount,
  PlaidAccount,
} from '@repo/db';

export type FullAccount = Account & {
  plaidAccount?: PlaidAccount | null;
  bankAccount?: BankAccount | null;
  investmentAccount?: InvestmentAccount | null;
  investmentPreTaxAccount?: InvestmentPreTaxAccount | null;
  liabilityAccount?: LiabilityAccount | null;
  lifeInsuranceAccount?: LifeInsuranceAccount | null;
  realEstateAccount?: RealEstateAccount | null;
};
