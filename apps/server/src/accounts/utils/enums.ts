enum BankAccountSubtype {
  CHECKING = 'CHECKING',
  SAVINGS = 'SAVINGS',
  MONEY_MARKET = 'MONEY_MARKET',
  CD = 'CD',
}

enum InvestmentAccountSubtype {
  SECURITIES = 'SECURITIES',
  CRYPTO = 'CRYPTO',
}

enum InvestmentPreTaxAccountSubtype {
  K_401 = 'K_401',
  B_403 = 'B_403',
  B_457 = 'B_457',
  TRADITIONAL_IRA = 'TRADITIONAL_IRA',
  ROTH_IRA = 'ROTH_IRA',
  SEP_IRA = 'SEP_IRA',
  SIMPLE_IRA = 'SIMPLE_IRA',
}

enum LiabilityAccountSubtype {
  MORTGAGE = 'MORTGAGE',
  CREDIT_CARD = 'CREDIT_CARD',
  LOAN = 'LOAN',
}

enum LifeInsuranceAccountSubtype {
  TERM_LIFE = 'TERM_LIFE',
  WHOLE_LIFE = 'WHOLE_LIFE',
  UNIVERSAL_LIFE = 'UNIVERSAL_LIFE',
  VARIABLE_LIFE = 'VARIABLE_LIFE',
}

enum RealEstateAccountSubtype {
  RENTAL_PROPERTY = 'RENTAL_PROPERTY',
  PRIMARY_RESIDENCE = 'PRIMARY_RESIDENCE',
}

export {
  BankAccountSubtype,
  InvestmentAccountSubtype,
  InvestmentPreTaxAccountSubtype,
  LiabilityAccountSubtype,
  LifeInsuranceAccountSubtype,
  RealEstateAccountSubtype,
};
