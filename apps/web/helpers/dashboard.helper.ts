import { AccountTypeEnum, LiabilityAccountTypeEnum } from '@repo/shared-types/enums';
import { AccountType } from '@repo/shared-types/types';
import { getCurrentBalance, getRealEstateCurrentValue } from './account.helpers';
import { startOfMonth, subMonths } from 'date-fns';
import { PeriodFilterEnum } from '@repo/shared-types/enums';

export const getAssetsAmount = (accounts: AccountType[] = []): number => {
  return accounts.reduce((sum, account) => {
    if (account.type === AccountTypeEnum.LIABILITY) return sum;
    if (account.type === AccountTypeEnum.REAL_ESTATE) {
      return sum + (getRealEstateCurrentValue(account) || 0);
    }
    return sum + (getCurrentBalance(account) ?? 0);
  }, 0);
};

export const getAssetsCount = (accounts: AccountType[] = []): number => {
  return accounts.filter(
    (account) =>
      account.type === AccountTypeEnum.BANK ||
      account.type === AccountTypeEnum.INSURANCE ||
      account.type === AccountTypeEnum.INVESTMENT ||
      account.type === AccountTypeEnum.INVESTMENT_PRETAX ||
      account.type === AccountTypeEnum.REAL_ESTATE,
  ).length;
};

export const getLiabilitiesAmount = (accounts: AccountType[] = []): number => {
  return accounts.reduce((sum, account) => {
    if (account.type !== AccountTypeEnum.LIABILITY) return sum;
    return sum + Math.abs(getCurrentBalance(account) ?? 0);
  }, 0);
};

export const getLiabilitiesCount = (accounts: AccountType[] = []): number => {
  return accounts.filter((account) => account.type === AccountTypeEnum.LIABILITY).length;
};

export const getNetWorth = (accounts: AccountType[] = []): number => {
  return getAssetsAmount(accounts) - getLiabilitiesAmount(accounts);
};

export const getInsuranceCoverageAmount = (accounts: AccountType[] = []): number => {
  return accounts.reduce((sum, account) => {
    if (account.type !== AccountTypeEnum.INSURANCE) return sum;
    return sum + (account.lifeInsuranceAccount?.coverageAmount ?? 0);
  }, 0);
};

export const getInsurancePoliciesCount = (accounts: AccountType[] = []): number => {
  return accounts.filter(
    (account) => account.type === AccountTypeEnum.INSURANCE && !!account.lifeInsuranceAccount?.coverageAmount,
  ).length;
};

export const getAssetsBreakdown = (accounts: AccountType[] = []) => {
  const bankAccounts = accounts.filter((account) => account.type === AccountTypeEnum.BANK);
  const invTaxable = accounts.filter((account) => account.type === AccountTypeEnum.INVESTMENT);
  const invPreTax = accounts.filter((account) => account.type === AccountTypeEnum.INVESTMENT_PRETAX);
  const realEstate = accounts.filter((account) => account.type === AccountTypeEnum.REAL_ESTATE);
  const insurance = accounts.filter((account) => account.type === AccountTypeEnum.INSURANCE);

  const bankAccountsValue = bankAccounts.reduce((s, account) => s + (getCurrentBalance(account) ?? 0), 0);
  const invTaxableValue = invTaxable.reduce((s, account) => s + (getCurrentBalance(account) ?? 0), 0);
  const invPreTaxValue = invPreTax.reduce((s, account) => s + (getCurrentBalance(account) ?? 0), 0);
  const realEstateValue = realEstate.reduce((s, account) => s + (getRealEstateCurrentValue(account) ?? 0), 0);
  const insuranceValue = insurance.reduce((s, account) => s + (getCurrentBalance(account) ?? 0), 0);

  const totalValue = bankAccountsValue + invTaxableValue + invPreTaxValue + realEstateValue + insuranceValue;

  const buckets = [
    {
      key: AccountTypeEnum.BANK,
      label: 'Bank Accounts',
      value: bankAccountsValue,
      count: bankAccounts.length,
      percentage: 0,
    },
    {
      key: AccountTypeEnum.INVESTMENT_PRETAX,
      label: 'Investment Pre-Tax',
      value: invPreTaxValue,
      count: invPreTax.length,
      percentage: 0,
    },
    {
      key: AccountTypeEnum.INVESTMENT,
      label: 'Investment Taxable',
      value: invTaxableValue,
      count: invTaxable.length,
      percentage: 0,
    },
    {
      key: AccountTypeEnum.REAL_ESTATE,
      label: 'Real Estate',
      value: realEstateValue,
      count: realEstate.length,
      percentage: 0,
    },
    {
      key: AccountTypeEnum.INSURANCE,
      label: 'Insurance',
      value: insuranceValue,
      count: insurance.length,
      percentage: 0,
    },
  ];

  const rawPercentages = buckets.map((bucket) => ({
    ...bucket,
    rawPercentage: totalValue > 0 ? (bucket.value / totalValue) * 100 : 0,
  }));

  const bucketsWithPercentages = rawPercentages.map((bucket) => {
    let displayPercentage = 0;
    if (totalValue > 0 && bucket.value > 0) {
      displayPercentage = Math.max(1, Math.round(bucket.rawPercentage));
    }
    return {
      ...bucket,
      percentage: displayPercentage,
    };
  });

  const totalDisplayPercentage = bucketsWithPercentages.reduce((sum, bucket) => sum + bucket.percentage, 0);

  if (totalDisplayPercentage > 100) {
    const largestBucketIndex = bucketsWithPercentages.reduce(
      (maxIndex, bucket, index) =>
        bucket.percentage > bucketsWithPercentages[maxIndex]!.percentage ? index : maxIndex,
      0,
    );
    bucketsWithPercentages[largestBucketIndex]!.percentage -= totalDisplayPercentage - 100;
  } else if (totalDisplayPercentage < 100) {
    const largestBucketIndex = bucketsWithPercentages.reduce(
      (maxIndex, bucket, index) =>
        bucket.percentage > bucketsWithPercentages[maxIndex]!.percentage ? index : maxIndex,
      0,
    );
    bucketsWithPercentages[largestBucketIndex]!.percentage += 100 - totalDisplayPercentage;
  }

  return bucketsWithPercentages;
};

export const getLiabilitiesBreakdown = (accounts: AccountType[] = []) => {
  const liabilities = accounts.filter((account) => account.type === AccountTypeEnum.LIABILITY);

  const mortgage = liabilities.filter((account) => account.subtype === LiabilityAccountTypeEnum.MORTGAGE);
  const creditCard = liabilities.filter((account) => account.subtype === LiabilityAccountTypeEnum.CREDIT_CARD);
  const loan = liabilities.filter((account) => account.subtype === LiabilityAccountTypeEnum.LOAN);

  const mortgageValue = mortgage.reduce((s, account) => s + Math.abs(getCurrentBalance(account) ?? 0), 0);
  const creditCardValue = creditCard.reduce((s, account) => s + Math.abs(getCurrentBalance(account) ?? 0), 0);
  const loanValue = loan.reduce((s, account) => s + Math.abs(getCurrentBalance(account) ?? 0), 0);

  const totalValue = mortgageValue + creditCardValue + loanValue;

  const buckets = [
    {
      key: LiabilityAccountTypeEnum.MORTGAGE,
      label: 'Mortgage',
      value: mortgageValue,
      count: mortgage.length,
      percentage: 0,
    },
    {
      key: LiabilityAccountTypeEnum.CREDIT_CARD,
      label: 'Credit Card',
      value: creditCardValue,
      count: creditCard.length,
      percentage: 0,
    },
    {
      key: LiabilityAccountTypeEnum.LOAN,
      label: 'Loan',
      value: loanValue,
      count: loan.length,
      percentage: 0,
    },
  ];

  const rawPercentages = buckets.map((bucket) => ({
    ...bucket,
    rawPercentage: totalValue > 0 ? (bucket.value / totalValue) * 100 : 0,
  }));

  const bucketsWithPercentages = rawPercentages.map((bucket) => {
    let displayPercentage = 0;
    if (totalValue > 0 && bucket.value > 0) {
      displayPercentage = Math.max(1, Math.round(bucket.rawPercentage));
    }
    return {
      ...bucket,
      percentage: displayPercentage,
    };
  });

  const totalDisplayPercentage = bucketsWithPercentages.reduce((sum, bucket) => sum + bucket.percentage, 0);

  if (totalDisplayPercentage > 100) {
    const largestBucketIndex = bucketsWithPercentages.reduce(
      (maxIndex, bucket, index) =>
        bucket.percentage > bucketsWithPercentages[maxIndex]!.percentage ? index : maxIndex,
      0,
    );
    bucketsWithPercentages[largestBucketIndex]!.percentage -= totalDisplayPercentage - 100;
  } else if (totalDisplayPercentage < 100) {
    const largestBucketIndex = bucketsWithPercentages.reduce(
      (maxIndex, bucket, index) =>
        bucket.percentage > bucketsWithPercentages[maxIndex]!.percentage ? index : maxIndex,
      0,
    );
    bucketsWithPercentages[largestBucketIndex]!.percentage += 100 - totalDisplayPercentage;
  }

  return bucketsWithPercentages;
};

export const getDateRange = (period: PeriodFilterEnum): { fromDate: string; toDate: string } => {
  const now = new Date();
  const today = now.toISOString();
  const startOfCurrentMonth = startOfMonth(now);

  const makeRolling = (monthsBack: number) => ({
    fromDate: startOfMonth(subMonths(startOfCurrentMonth, monthsBack)).toISOString(),
    toDate: today,
  });

  if (period === PeriodFilterEnum.THIS_YEAR) {
    const from = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    return { fromDate: from.toISOString(), toDate: endOfYear.toISOString() };
  }

  return makeRolling(
    period === PeriodFilterEnum.PAST_3_MONTHS ? 2 : period === PeriodFilterEnum.PAST_6_MONTHS ? 5 : 11,
  );
};

export const formatMonthLabel = (monthKey: string) => {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const monthShort = new Date(year, month - 1, 1).toLocaleString('en-US', { month: 'short' });
  return `${monthShort} ${String(year).slice(-2)}`;
};

export const formatXAxisWeekLabelFromBucketKey = (bucketKey: string) => {
  const [year, month, day] = bucketKey.split('-').map(Number);
  if (!year || !month || !day) return bucketKey;
  return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}-${String(year).slice(-2)}`;
};

export const formatXAxisMonthLabelFromBucketKey = (bucketKey: string) => {
  if (/^\d{4}-\d{2}$/.test(bucketKey)) {
    return formatMonthLabel(bucketKey);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(bucketKey)) {
    return formatMonthLabel(bucketKey);
  }
  return bucketKey;
};

export const formatXAxisLabelFromBucketKey = (bucketKey: string) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(bucketKey)) {
    return formatXAxisWeekLabelFromBucketKey(bucketKey);
  }
  if (/^\d{4}-\d{2}$/.test(bucketKey)) {
    return formatXAxisMonthLabelFromBucketKey(bucketKey);
  }
  return bucketKey;
};

export const getMonthBoundaryTicksFromBucketKeys = (bucketKeys: string[]) => {
  const ticks: string[] = [];
  let prevMonth: string | null = null;

  for (const key of bucketKeys) {
    const monthKey = /^\d{4}-\d{2}/.test(key) ? key.slice(0, 7) : key;
    if (monthKey !== prevMonth) {
      ticks.push(key);
      prevMonth = monthKey;
    }
  }

  return ticks;
};

export const formatCurrencyCompact = (value: number) => {
  const abs = Math.abs(value);

  const format = (n: number, suffix: 'k' | 'M') => {
    const s = n.toFixed(2);
    return `$${s.endsWith('.00') ? s.slice(0, -3) : s}${suffix}`;
  };

  if (abs >= 1000000) {
    return format(value / 1000000, 'M');
  }

  if (abs >= 1000) {
    return format(value / 1000, 'k');
  }

  const s = value.toFixed(2);
  return `$${s.endsWith('.00') ? s.slice(0, -3) : s}`;
};
