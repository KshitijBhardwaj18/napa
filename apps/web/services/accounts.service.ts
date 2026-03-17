import { ApiClient } from '@/lib/api-client';
import {
  AccountType,
  BankAccountInput,
  InvestmentAccountInput,
  InvestmentPreTaxAccountInput,
  LiabilityAccountInput,
  LifeInsuranceAccountInput,
  RealEstateAccountInput,
} from '@repo/shared-types/types';

export class AccountsService {
  static async getAccounts() {
    return await ApiClient.get<AccountType[]>('/api/accounts');
  }

  static async createPlaidLinkToken(products: string[]) {
    return await ApiClient.get<string>(`/api/accounts/plaid/link-token?products=${products.join(',')}`);
  }

  static async exchangePlaidPublicToken(publicToken: string) {
    return await ApiClient.post<{ duplicateAccounts: AccountType[]; newAccounts: AccountType[] }>(
      `/api/accounts/plaid/exchange-public-token/${publicToken}`,
    );
  }

  static async deleteAccount(accountId: string) {
    return await ApiClient.delete<{ message: string }>(`/api/accounts/${accountId}`);
  }

  static async getAccount(accountId: string) {
    return await ApiClient.get<AccountType>(`/api/accounts/${accountId}`);
  }

  // Bank Account
  static async createBankAccount(bankAccount: BankAccountInput) {
    return await ApiClient.post('/api/accounts/bank', bankAccount);
  }

  static async updateBankAccount(bankAccount: Partial<BankAccountInput>, accountId: string) {
    return await ApiClient.put(`/api/accounts/bank/${accountId}`, bankAccount);
  }

  // Investment Account
  static async createInvestmentAccount(investmentAccount: InvestmentAccountInput) {
    return await ApiClient.post('/api/accounts/investment', investmentAccount);
  }

  static async updateInvestmentAccount(investmentAccount: Partial<InvestmentAccountInput>, accountId: string) {
    return await ApiClient.put(`/api/accounts/investment/${accountId}`, investmentAccount);
  }

  // Investment Pre-Tax Account
  static async createInvestmentPreTaxAccount(investmentPreTaxAccount: InvestmentPreTaxAccountInput) {
    return await ApiClient.post('/api/accounts/investment-pre-tax', investmentPreTaxAccount);
  }

  static async updateInvestmentPreTaxAccount(
    investmentPreTaxAccount: Partial<InvestmentPreTaxAccountInput>,
    accountId: string,
  ) {
    return await ApiClient.put(`/api/accounts/investment-pre-tax/${accountId}`, investmentPreTaxAccount);
  }

  // Liability Account
  static async createLiabilityAccount(liabilityAccount: LiabilityAccountInput) {
    return await ApiClient.post('/api/accounts/liability', liabilityAccount);
  }

  static async updateLiabilityAccount(liabilityAccount: Partial<LiabilityAccountInput>, accountId: string) {
    return await ApiClient.put(`/api/accounts/liability/${accountId}`, liabilityAccount);
  }

  // Life Insurance Account
  static async createLifeInsuranceAccount(lifeInsuranceAccount: LifeInsuranceAccountInput) {
    return await ApiClient.post('/api/accounts/life-insurance', lifeInsuranceAccount);
  }

  static async updateLifeInsuranceAccount(lifeInsuranceAccount: Partial<LifeInsuranceAccountInput>, accountId: string) {
    return await ApiClient.put(`/api/accounts/life-insurance/${accountId}`, lifeInsuranceAccount);
  }

  // Real Estate Account
  static async createRealEstateAccount(realEstateAccount: RealEstateAccountInput) {
    return await ApiClient.post('/api/accounts/real-estate', realEstateAccount);
  }

  static async updateRealEstateAccount(realEstateAccount: Partial<RealEstateAccountInput>, accountId: string) {
    return await ApiClient.put(`/api/accounts/real-estate/${accountId}`, realEstateAccount);
  }
}
