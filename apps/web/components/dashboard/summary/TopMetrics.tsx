import React from 'react';
import { CreditCard, PiggyBank, ShieldCheck, Wallet } from 'lucide-react';
import { formatAmount } from '@/utils/string.utils';
import { Card, CardContent } from '@repo/ui/components/card';
import { Info } from 'lucide-react';
import { cn } from '@repo/ui/lib/utils';
import CustomTooltip from '@/components/CustomTooltip';
import { AccountType } from '@repo/shared-types/types';
import {
  getAssetsAmount,
  getAssetsCount,
  getInsuranceCoverageAmount,
  getInsurancePoliciesCount,
  getLiabilitiesAmount,
  getLiabilitiesCount,
  getNetWorth,
} from '@/helpers/dashboard.helper';

interface MetricCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  countLabel?: string;
  className?: string;
  infoTooltip?: string;
}

const MetricCard = (params: MetricCardProps) => {
  const { icon, title, value, countLabel, className, infoTooltip } = params;

  return (
    <Card className={cn('shadow-none py-4', className)}>
      <CardContent className='space-y-2'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center justify-center rounded-xl bg-secondary/10 w-12 h-12'>{icon}</div>

          {infoTooltip && (
            <CustomTooltip content={infoTooltip} className='max-w-44'>
              <button type='button' aria-label='More information'>
                <Info className='size-4 text-muted-foreground' />
              </button>
            </CustomTooltip>
          )}
        </div>

        <div className='space-y-3'>
          <p className='font-semibold'>{title}</p>
          <div>
            <p className='text-2xl font-semibold'>{value}</p>
            {countLabel && <p className='text-sm font-medium'>{countLabel}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface TopMetricsProps {
  accounts?: AccountType[];
  showAmount?: boolean;
}

const TopMetrics = ({ accounts = [], showAmount = true }: TopMetricsProps) => {
  const assetsAmount = getAssetsAmount(accounts);
  const assetsCount = getAssetsCount(accounts);
  const liabilitiesAmount = getLiabilitiesAmount(accounts);
  const liabilitiesCount = getLiabilitiesCount(accounts);
  const netWorth = getNetWorth(accounts);
  const insuranceCoverageAmount = getInsuranceCoverageAmount(accounts);
  const insurancePoliciesCount = getInsurancePoliciesCount(accounts);

  const assetsCountLabel = `${assetsCount} account${assetsCount === 1 ? '' : 's'}`;
  const liabilitiesCountLabel = `${liabilitiesCount} account${liabilitiesCount === 1 ? '' : 's'}`;
  const insurancePoliciesLabel = `${insurancePoliciesCount} polic${insurancePoliciesCount === 1 ? 'y' : 'ies'}`;

  const netWorthValue = netWorth > 0 ? `+${formatAmount(netWorth)}` : formatAmount(netWorth);

  return (
    <div className='grid gap-6 grid-cols-4'>
      <MetricCard
        icon={<Wallet className='size-6 text-secondary' />}
        title='Total Assets'
        value={formatAmount(assetsAmount, 'USD', showAmount)}
        countLabel={assetsCountLabel}
        infoTooltip='Includes bank, investment, pre-tax investment, and real estate accounts.'
      />

      <MetricCard
        icon={<CreditCard className='size-6 text-secondary' />}
        title='Total Liabilities'
        value={formatAmount(liabilitiesAmount, 'USD', showAmount)}
        countLabel={liabilitiesCountLabel}
        infoTooltip='Includes all liability accounts such as mortgages and credit cards.'
      />

      <MetricCard
        icon={<PiggyBank className='size-6 text-secondary' />}
        title='Net Worth'
        value={showAmount ? netWorthValue : formatAmount(netWorth, 'USD', false)}
        infoTooltip='Net worth is calculated as total assets minus total liabilities.'
      />

      <MetricCard
        icon={<ShieldCheck className='size-6 text-secondary' />}
        title='Insurance Coverage'
        value={formatAmount(insuranceCoverageAmount, 'USD', showAmount)}
        countLabel={insurancePoliciesLabel}
        infoTooltip='Total coverage amount across all life insurance policies.'
      />
    </div>
  );
};

export default TopMetrics;
