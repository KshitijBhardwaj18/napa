import {
  AccountTypeEnum,
  BankAccountTypeEnum,
  InvestmentAccountTypeEnum,
  InvestmentPreTaxAccountTypeEnum,
  LiabilityAccountTypeEnum,
  LifeInsuranceAccountTypeEnum,
  RealEstateAccountTypeEnum,
  UserRoleEnum,
} from '@repo/shared-types/enums';
import {
  BookA,
  BookOpen,
  ChartLine,
  CreditCard,
  HeartHandshake,
  House,
  Landmark,
  Scale,
  Shield,
  Smartphone,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react';

export const accountTypeGroups = [
  {
    label: 'Bank Account',
    longLabel: 'Bank Account',
    value: AccountTypeEnum.BANK,
    icon: Landmark,
    types: [
      {
        label: 'Checking Account',
        value: BankAccountTypeEnum.CHECKING,
      },
      {
        label: 'Savings Account',
        value: BankAccountTypeEnum.SAVINGS,
      },
      {
        label: 'Money Market Account',
        value: BankAccountTypeEnum.MONEY_MARKET,
      },
      {
        label: 'Certificate of Deposit Account',
        value: BankAccountTypeEnum.CD,
      },
    ],
  },
  {
    label: 'Investment Taxable',
    longLabel: 'Investment Account Taxable',
    value: AccountTypeEnum.INVESTMENT,
    icon: CreditCard,
    types: [
      {
        label: 'Securities Account',
        value: InvestmentAccountTypeEnum.SECURITIES,
      },
      {
        label: 'Crypto Account',
        value: InvestmentAccountTypeEnum.CRYPTO,
      },
    ],
  },
  {
    label: 'Investment Pre-Tax',
    longLabel: 'Investment Account Pre-Tax (Retirement)',
    value: AccountTypeEnum.INVESTMENT_PRETAX,
    icon: CreditCard,
    types: [
      {
        label: '401(k)',
        value: InvestmentPreTaxAccountTypeEnum.K_401,
      },
      {
        label: '403(b)',
        value: InvestmentPreTaxAccountTypeEnum.B_403,
      },
      {
        label: 'Traditional IRA',
        value: InvestmentPreTaxAccountTypeEnum.TRADITIONAL_IRA,
      },
      {
        label: 'Roth IRA',
        value: InvestmentPreTaxAccountTypeEnum.ROTH_IRA,
      },
      {
        label: '457(b) - Governmental',
        value: InvestmentPreTaxAccountTypeEnum.B_457,
      },
      {
        label: 'SEP IRA',
        value: InvestmentPreTaxAccountTypeEnum.SEP_IRA,
      },
      {
        label: 'Simple IRA',
        value: InvestmentPreTaxAccountTypeEnum.SIMPLE_IRA,
      },
    ],
  },
  {
    label: 'Liabilities',
    longLabel: 'Liabilities',
    value: AccountTypeEnum.LIABILITY,
    icon: Scale,
    types: [
      {
        label: 'Credit Card',
        value: LiabilityAccountTypeEnum.CREDIT_CARD,
      },
      {
        label: 'Mortgage',
        value: LiabilityAccountTypeEnum.MORTGAGE,
      },
      {
        label: 'Loan',
        value: LiabilityAccountTypeEnum.LOAN,
      },
    ],
  },
  {
    label: 'Life Insurance',
    longLabel: 'Life Insurance',
    value: AccountTypeEnum.INSURANCE,
    icon: HeartHandshake,
    types: [
      {
        label: 'Term Life',
        value: LifeInsuranceAccountTypeEnum.TERM_LIFE,
      },
      {
        label: 'Whole Life',
        value: LifeInsuranceAccountTypeEnum.WHOLE_LIFE,
      },
      {
        label: 'Universal Life',
        value: LifeInsuranceAccountTypeEnum.UNIVERSAL_LIFE,
      },
      {
        label: 'Variable Life',
        value: LifeInsuranceAccountTypeEnum.VARIABLE_LIFE,
      },
    ],
  },
  {
    label: 'Real Estate',
    longLabel: 'Real Estate',
    value: AccountTypeEnum.REAL_ESTATE,
    icon: House,
    types: [
      {
        label: 'Rental Property',
        value: RealEstateAccountTypeEnum.RENTAL_PROPERTY,
      },
      {
        label: 'Primary Residence',
        value: RealEstateAccountTypeEnum.PRIMARY_RESIDENCE,
      },
    ],
  },
  {
    label: 'Other',
    longLabel: 'Other',
    value: AccountTypeEnum.OTHER,
    icon: ChartLine,
    types: [
      {
        label: 'Other',
        value: 'other',
      },
    ],
  },
];
