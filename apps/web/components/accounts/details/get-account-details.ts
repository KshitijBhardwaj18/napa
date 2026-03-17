import { getAccountSubtype, getAccountType } from '@/helpers/account.helpers';
import { convertDateToReadable, enumToText } from '@/utils';
import { AccountTypeEnum, LiabilityAccountTypeEnum } from '@repo/shared-types/enums';
import { AccountType } from '@repo/shared-types/types';

export type AccountDetails = {
  title: string;
  fields: {
    label: string;
    value: string;
  }[];
};

const convertToString = (
  value?: number | string | null,
  symbol: string = '',
  position: 'prefix' | 'suffix' = 'prefix',
): string => {
  if (!value) return '-';
  const formattedValue = value.toString();
  if (symbol && position === 'prefix') {
    return `${symbol} ${formattedValue}`;
  } else if (symbol && position === 'suffix') {
    return `${formattedValue} ${symbol}`;
  }
  return formattedValue;
};

export const safeParseBoolean = (input: any) => {
  if (typeof input === 'boolean') return input ? 'Yes' : 'No';
  else return '-';
};

export const getBankAccountDetails = (account: AccountType): AccountDetails[] => {
  if (account.type !== AccountTypeEnum.BANK) return [];
  const type = getAccountType(account);
  const subtype = getAccountSubtype(account);
  const details: AccountDetails[] = [];

  details.push({
    title: 'Basic Information',
    fields: [
      {
        label: 'Account Name',
        value: account.bankAccount?.accountName || '-',
      },
      {
        label: 'Account Type',
        value: type || 'Other',
      },
      {
        label: 'Account Subtype',
        value: subtype || 'Other',
      },
      {
        label: 'Institution Name',
        value: account.bankAccount?.institutionName || '-',
      },
      {
        label: 'Account Number',
        value: account.bankAccount?.accountNumber || account.plaidAccount?.maskedAccountNumber || '-',
      },
    ],
  });
  details.push({
    title: 'Account Specific Information',
    fields: [
      {
        label: 'Institution Routing Number',
        value: account.bankAccount?.institutionRoutingNumber || '-',
      },
      {
        label: 'Account Holder',
        value: account.bankAccount?.accountHolderName || '-',
      },
      {
        label: 'Ownership Type',
        value: enumToText(account.bankAccount?.ownershipType?.toUpperCase(), false) || '-',
      },
      {
        label: 'Joint Account Holder',
        value: account.bankAccount?.jointAccountHolderName || '-',
      },
      {
        label: 'Beneficiaries',
        value: account.bankAccount?.beneficiaries?.split(',').join(', ') || '-',
      },
    ],
  });
  details.push({
    title: 'Interest Rate & Terms',
    fields: [
      {
        label: 'Interest Rate',
        value: convertToString(account.bankAccount?.interestRate, '%', 'suffix'),
      },
      {
        label: 'Minimum Balance',
        value: convertToString(account.bankAccount?.minimumBalance, '$', 'prefix'),
      },
      {
        label: 'Low Balance Fee',
        value: convertToString(account.bankAccount?.lowBalanceFee, '$', 'prefix'),
      },
      {
        label: 'Monthly Fee',
        value: convertToString(account.bankAccount?.monthlyFee, '$', 'prefix'),
      },
      {
        label: 'Maturity Date',
        value: convertDateToReadable(account.bankAccount?.maturityDate),
      },
      {
        label: 'Term in Months',
        value: convertToString(account.bankAccount?.termInMonths),
      },
      {
        label: 'Auto Renewal',
        value: safeParseBoolean(account.bankAccount?.autoRenewal),
      },
    ],
  });

  return details;
};

export const getInvestmentAccountDetails = (account: AccountType): AccountDetails[] => {
  if (account.type !== AccountTypeEnum.INVESTMENT) return [];
  const type = getAccountType(account);
  const subtype = getAccountSubtype(account);
  const details: AccountDetails[] = [];

  details.push({
    title: 'Basic Information',
    fields: [
      {
        label: 'Account Name',
        value: account.investmentAccount?.accountName || '-',
      },
      {
        label: 'Account Type',
        value: type || 'Other',
      },
      {
        label: 'Account Subtype',
        value: subtype || 'Other',
      },
      {
        label: 'Institution Name',
        value: account.investmentAccount?.institutionName || '-',
      },
      {
        label: 'Account Number',
        value: account.investmentAccount?.accountNumber || account.plaidAccount?.maskedAccountNumber || '-',
      },
    ],
  });
  details.push({
    title: 'Account Specific Information',
    fields: [
      {
        label: 'Account Holder',
        value: account.investmentAccount?.accountHolderName || '-',
      },
      {
        label: 'Ownership Type',
        value: enumToText(account.investmentAccount?.ownershipType?.toUpperCase(), false) || '-',
      },
      {
        label: 'Joint Account Holder',
        value: account.investmentAccount?.jointAccountHolderName || '-',
      },
      {
        label: 'Beneficiaries',
        value: account.investmentAccount?.beneficiaries?.split(',').join(', ') || '-',
      },
      {
        label: 'Year to Date Return',
        value: convertToString(account.investmentAccount?.yearToDateReturn, '%', 'suffix'),
      },
      {
        label: 'Management Fee',
        value: convertToString(account.investmentAccount?.managementFee, '%', 'suffix'),
      },
    ],
  });

  return details;
};

export const getInvestmentPreTaxAccountDetails = (account: AccountType): AccountDetails[] => {
  if (account.type !== AccountTypeEnum.INVESTMENT_PRETAX) return [];
  const type = getAccountType(account);
  const subtype = getAccountSubtype(account);
  const details: AccountDetails[] = [];

  details.push({
    title: 'Basic Information',
    fields: [
      {
        label: 'Account Name',
        value: account.investmentPreTaxAccount?.accountName || '-',
      },
      {
        label: 'Account Type',
        value: type || 'Other',
      },
      {
        label: 'Account Subtype',
        value: subtype || 'Other',
      },
      {
        label: 'Institution Name',
        value: account.investmentPreTaxAccount?.institutionName || '-',
      },
      {
        label: 'Account Number',
        value: account.investmentPreTaxAccount?.accountNumber || account.plaidAccount?.maskedAccountNumber || '-',
      },
      {
        label: 'RMD Status',
        value: enumToText(account.investmentPreTaxAccount?.rmdStatus?.toUpperCase(), false) || '-',
      },
    ],
  });
  details.push({
    title: 'Account Specific Information',
    fields: [
      {
        label: 'Ownership Type',
        value: enumToText(account.investmentPreTaxAccount?.ownershipType?.toUpperCase(), false) || '-',
      },
      {
        label: 'Beneficiaries',
        value: account.investmentPreTaxAccount?.beneficiaries?.split(',').join(', ') || '-',
      },
      {
        label: 'Employer or Plan Sponsor',
        value: account.investmentPreTaxAccount?.employerOrPlanSponsor || '-',
      },
      {
        label: 'Vesting Status',
        value: enumToText(account.investmentPreTaxAccount?.vestingStatus?.toUpperCase(), false) || '-',
      },
      {
        label: 'Last Contribution Date',
        value: convertDateToReadable(account.investmentPreTaxAccount?.lastContributionDate),
      },
      {
        label: 'Contribution Type',
        value: enumToText(account.investmentPreTaxAccount?.contributionType?.toUpperCase(), false) || '-',
      },
      {
        label: 'Annual Employer Match Rate',
        value: convertToString(account.investmentPreTaxAccount?.annualEmployerMatchRate, '%', 'suffix'),
      },
      {
        label: 'Employer Match Rate',
        value: enumToText(account.investmentPreTaxAccount?.employerMatchRate?.toUpperCase(), false) || '-',
      },
      {
        label: 'Annual Contribution Limit',
        value: convertToString(account.investmentPreTaxAccount?.annualContributionLimit, '$', 'prefix'),
      },
      {
        label: 'Current Year Contributons',
        value: convertToString(account.investmentPreTaxAccount?.currentYearContributons, '$', 'prefix'),
      },
      {
        label: 'Expected Retirement Date',
        value: convertDateToReadable(account.investmentPreTaxAccount?.expectedRetirementDate),
      },
      {
        label: 'Vesting Schedule',
        value: enumToText(account.investmentPreTaxAccount?.vestingSchedule?.toUpperCase(), false) || '-',
      },
      {
        label: 'Penalty Exemption Eligibility',
        value: enumToText(account.investmentPreTaxAccount?.penaltyExemptionEligibility?.toUpperCase(), false) || '-',
      },
      {
        label: 'Employer Contribution Rate',
        value: convertToString(account.investmentPreTaxAccount?.employerContributionRate, '%', 'suffix'),
      },
      {
        label: 'Contribution Deadlines',
        value: convertDateToReadable(account.investmentPreTaxAccount?.contributionDeadlines),
      },
    ],
  });
  return details;
};

export const getLiabilityAccountDetails = (account: AccountType): AccountDetails[] => {
  if (account.type !== AccountTypeEnum.LIABILITY) return [];
  const type = getAccountType(account);
  const subtype = getAccountSubtype(account);
  const details: AccountDetails[] = [];
  const isMortgage = subtype === LiabilityAccountTypeEnum.MORTGAGE;

  details.push({
    title: 'Basic Information',
    fields: [
      {
        label: 'Account Name',
        value: account.liabilityAccount?.accountName || '-',
      },
      {
        label: 'Account Type',
        value: type || 'Other',
      },
      {
        label: 'Account Subtype',
        value: subtype || 'Other',
      },
      {
        label: 'Institution Name',
        value: account.liabilityAccount?.institutionName || '-',
      },
      {
        label: 'Account Number',
        value: account.liabilityAccount?.accountNumber || account.plaidAccount?.maskedAccountNumber || '-',
      },
    ],
  });
  details.push({
    title: 'Account Specific Information',
    fields: [
      {
        label: 'Ownership Type',
        value: enumToText(account.liabilityAccount?.ownershipType?.toUpperCase(), false) || '-',
      },
      {
        label: 'Joint Account Holder',
        value: account.liabilityAccount?.jointAccountHolderName || '-',
      },
      {
        label: 'Credit Limit',
        value: convertToString(account.liabilityAccount?.creditLimit, '$', 'prefix'),
      },
      {
        label: 'Expiration Date',
        value: convertDateToReadable(account.liabilityAccount?.expirationDate),
      },
      {
        label: 'Purchase APR',
        value: convertToString(account.liabilityAccount?.purchaseAPR, '%', 'suffix'),
      },
      {
        label: 'Cash Advance APR',
        value: convertToString(account.liabilityAccount?.cashAdvanceAPR, '%', 'suffix'),
      },
      {
        label: 'Cash Advance Limit',
        value: convertToString(account.liabilityAccount?.cashAdvanceLimit, '$', 'prefix'),
      },
      {
        label: 'Next Payment Due Date',
        value: convertDateToReadable(account.liabilityAccount?.nextPaymentDueDate),
      },
      {
        label: 'Annual Fee',
        value: convertToString(account.liabilityAccount?.annualFee, '$', 'prefix'),
      },
      {
        label: 'Late Fee',
        value: convertToString(account.liabilityAccount?.lateFee, '$', 'prefix'),
      },
    ],
  });
  details.push({
    title: isMortgage ? 'Mortgage Specific Information' : 'Loan Specific Information',
    fields: [
      {
        label: 'Original Loan Amount',
        value: convertToString(account.liabilityAccount?.originalLoanAmount, '$', 'prefix'),
      },
      {
        label: 'Annual Interest Rate',
        value: convertToString(account.liabilityAccount?.annualInterestRate, '%', 'suffix'),
      },
      {
        label: 'Monthly Payment',
        value: convertToString(account.liabilityAccount?.monthlyPayment, '$', 'prefix'),
      },
      {
        label: 'Term in Years',
        value: convertToString(account.liabilityAccount?.termInYears),
      },
      {
        label: 'Property Value',
        value: convertToString(account.liabilityAccount?.propertyValue, '$', 'prefix'),
      },
      {
        label: 'Escrow Balance',
        value: convertToString(account.liabilityAccount?.escrowBalance, '$', 'prefix'),
      },
      {
        label: 'Property Address',
        value: account.liabilityAccount?.propertyAddress || '-',
      },
    ],
  });
  return details;
};

export const getLifeInsuranceAccountDetails = (account: AccountType): AccountDetails[] => {
  if (account.type !== AccountTypeEnum.INSURANCE) return [];
  const type = getAccountType(account);
  const subtype = getAccountSubtype(account);
  const details: AccountDetails[] = [];

  details.push({
    title: 'Basic Information',
    fields: [
      {
        label: 'Account Name',
        value: account.lifeInsuranceAccount?.accountName || '-',
      },
      {
        label: 'Account Type',
        value: type || 'Other',
      },
      {
        label: 'Account Subtype',
        value: subtype || 'Other',
      },
      {
        label: 'Institution Name',
        value: account.lifeInsuranceAccount?.institutionName || '-',
      },
      {
        label: 'Policy Number',
        value: account.lifeInsuranceAccount?.policyNumber || '-',
      },
    ],
  });
  details.push({
    title: 'Account Specific Information',
    fields: [
      {
        label: 'Ownership Type',
        value: enumToText(account.lifeInsuranceAccount?.ownershipType?.toUpperCase(), false) || '-',
      },
      {
        label: 'Beneficiaries',
        value: account.lifeInsuranceAccount?.beneficiaries?.split(',').join(', ') || '-',
      },
      {
        label: 'Coverage Amount',
        value: convertToString(account.lifeInsuranceAccount?.coverageAmount, '$', 'prefix'),
      },
      {
        label: 'Cash Value',
        value: convertToString(account.lifeInsuranceAccount?.cashValue, '$', 'prefix'),
      },
      {
        label: 'Monthly Premium',
        value: convertToString(account.lifeInsuranceAccount?.monthlyPremium, '$', 'prefix'),
      },
      {
        label: 'Policy Start Date',
        value: convertDateToReadable(account.lifeInsuranceAccount?.policyStartDate),
      },
      {
        label: 'Policy End Date',
        value: convertDateToReadable(account.lifeInsuranceAccount?.policyEndDate),
      },
      {
        label: 'Last Premium Payment Date',
        value: convertDateToReadable(account.lifeInsuranceAccount?.lastPremiumPaymentDate),
      },
    ],
  });

  return details;
};

export const getRealEstateAccountDetails = (account: AccountType): AccountDetails[] => {
  if (account.type !== AccountTypeEnum.REAL_ESTATE) return [];
  const type = getAccountType(account);
  const subtype = getAccountSubtype(account);
  const details: AccountDetails[] = [];

  details.push({
    title: 'Account Specific Information',
    fields: [
      {
        label: 'Ownership Type',
        value: enumToText(account.realEstateAccount?.ownershipType?.toUpperCase(), false) || '-',
      },
      {
        label: 'Purchase Price',
        value: convertToString(account.realEstateAccount?.purchasePrice, '$', 'prefix'),
      },
      {
        label: 'Current Value',
        value: convertToString(account.realEstateAccount?.currentValue, '$', 'prefix'),
      },
      {
        label: 'Annual Property Taxes',
        value: convertToString(account.realEstateAccount?.annualPropertyTaxes, '$', 'prefix'),
      },
      {
        label: 'Annual HOA Fees',
        value: convertToString(account.realEstateAccount?.annualHOAFees, '$', 'prefix'),
      },
      {
        label: 'Purchase Date',
        value: convertDateToReadable(account.realEstateAccount?.purchaseDate),
      },
      {
        label: 'Last Appraisal Date',
        value: convertDateToReadable(account.realEstateAccount?.lastAppraisalDate),
      },
      {
        label: 'Property Address',
        value: account.realEstateAccount?.propertyAddress || '-',
      },
    ],
  });

  details.push({
    title: 'Lease Information',
    fields: [
      {
        label: 'Tenant Name',
        value: account.realEstateAccount?.tenantName || '-',
      },
      {
        label: 'Monthly Rent',
        value: convertToString(account.realEstateAccount?.monthlyRent, '$', 'prefix'),
      },
      {
        label: 'Lease Start Date',
        value: convertDateToReadable(account.realEstateAccount?.leaseStartDate),
      },
      {
        label: 'Lease End Date',
        value: convertDateToReadable(account.realEstateAccount?.leaseEndDate),
      },
      {
        label: 'Annual Management Fee',
        value: convertToString(account.realEstateAccount?.annualManagementFee, '$', 'prefix'),
      },
    ],
  });

  return details;
};
