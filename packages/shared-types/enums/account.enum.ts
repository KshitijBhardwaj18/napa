export enum AccountHealthStatusEnum {
  HEALTHY = 'HEALTHY',
  UNHEALTHY = 'UNHEALTHY',
  NEEDS_ATTENTION = 'NEEDS_ATTENTION',
}

export enum AccountConnectionTypeEnum {
  PLAID = 'PLAID',
  MANUAL = 'MANUAL',
}

export enum AccountTypeEnum {
  BANK = 'BANK',
  INVESTMENT = 'INVESTMENT',
  LIABILITY = 'LIABILITY',
  INSURANCE = 'INSURANCE',
  REAL_ESTATE = 'REAL_ESTATE',
  INVESTMENT_PRETAX = 'INVESTMENT_PRETAX',
  OTHER = 'OTHER',
}

export enum OwnershipTypeEnum {
  INDIVIDUAL = 'INDIVIDUAL',
  JOINT = 'JOINT',
  CUSTODIAL = 'CUSTODIAL',
  TRUST = 'TRUST',
  BUSINESS = 'BUSINESS',
}

export enum BankAccountTypeEnum {
  CHECKING = 'CHECKING',
  SAVINGS = 'SAVINGS',
  MONEY_MARKET = 'MONEY_MARKET',
  CD = 'CD',
}

export enum InvestmentAccountTypeEnum {
  SECURITIES = 'SECURITIES',
  CRYPTO = 'CRYPTO',
}

export enum InvestmentPreTaxAccountTypeEnum {
  K_401 = 'K_401',
  B_403 = 'B_403',
  B_457 = 'B_457',
  TRADITIONAL_IRA = 'TRADITIONAL_IRA',
  ROTH_IRA = 'ROTH_IRA',
  SEP_IRA = 'SEP_IRA',
  SIMPLE_IRA = 'SIMPLE_IRA',
}

export enum LiabilityAccountTypeEnum {
  MORTGAGE = 'MORTGAGE',
  CREDIT_CARD = 'CREDIT_CARD',
  LOAN = 'LOAN',
}

export enum LifeInsuranceAccountTypeEnum {
  TERM_LIFE = 'TERM_LIFE',
  WHOLE_LIFE = 'WHOLE_LIFE',
  UNIVERSAL_LIFE = 'UNIVERSAL_LIFE',
  VARIABLE_LIFE = 'VARIABLE_LIFE',
}

export enum RealEstateAccountTypeEnum {
  RENTAL_PROPERTY = 'RENTAL_PROPERTY',
  PRIMARY_RESIDENCE = 'PRIMARY_RESIDENCE',
}

// Dropdown options enums

export enum RMDStatusEnum {
  NOT_REQUIRED = 'NOT_REQUIRED',
  REQUIRED_NOT_TAKEN = 'REQUIRED_NOT_TAKEN',
  REQUIRED_COMPLETED = 'REQUIRED_COMPLETED',
}

export enum VestingStatusEnum {
  FULLY_VESTED = 'FULLY_VESTED',
  PARTIALLY_VESTED = 'PARTIALLY_VESTED',
  NOT_VESTED = 'NOT_VESTED',
}

export enum ContributionTypeEnum {
  PRE_TAX = 'PRE_TAX',
  AFTER_TAX = 'AFTER_TAX',
  ROLLOVER_EMPLOYER_PLAN = 'ROLLOVER_EMPLOYER_PLAN',
  ROLLOVER_ANOTHER_IRA = 'ROLLOVER_ANOTHER_IRA',
  RECHARACTERIZED = 'RECHARACTERIZED',
}

export enum EmployerMatchRateEnum {
  _3_PERCENT = '3%',
  _1_TO_2_PERCENT = '1-2%',
  _2_PERCENT_NON_ELECTIVE = '2% Non-Elective',
  NO_MATCH = 'No Match',
  UNKNOWN = 'Unknown',
}

export enum PenaltyExemptionEligibilityEnum {
  PENALTY_EXEMPT = 'PENALTY_EXEMPT',
  PENALTY_NOT_EXEMPT = 'PENALTY_NOT_EXEMPT',
  UNKNOWN = 'UNKNOWN',
}

export enum ExployerContributionRateEnum {
  NO_CURRENT_CONTRIBUTIONS = 'No Current Contributions (0%)',
  ONE_TO_TEN_PERCENT = '1–10%',
  ELEVEN_TO_TWENTY_PERCENT = '11–20%',
  TWENTY_ONE_TO_TWENTY_FIVE_PERCENT_MAX = '21–25% (Max)',
  VARIES_BY_YEAR = 'Varies by Year',
  UNKNOWN = 'Unknown',
}
