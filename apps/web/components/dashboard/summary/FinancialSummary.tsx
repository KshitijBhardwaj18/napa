'use client';

import React from 'react';
import TopMetrics from './TopMetrics';
import FinancialSummaryHeader from './FinancialSummaryHeader';
import { useGetAccounts } from '@/queries';
import { DataLoader } from '@/components/general/DataLoader';
import AccountsBreakdown from './AccountsBreakdown';
import InflowOutflowCard from './InflowOutflowCard';
import NetWorthTrendCard from './NetworthTrendCard';
import { useAuth } from '@/contexts/AuthContext';
import { DelegatePermissionLevelEnum, UserRoleEnum } from '@repo/shared-types/enums';

const FinancialSummary = () => {
  const user = useAuth();
  const isLimitedViewDelegate =
    user.role === UserRoleEnum.DELEGATE && user.delegate?.permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW;

  const { data: accounts = [], isLoading } = useGetAccounts();

  if (isLoading) {
    return <DataLoader message='Loading financial summary...' />;
  }

  return (
    <div className='space-y-4 py-2'>
      <FinancialSummaryHeader />
      <TopMetrics accounts={accounts} showAmount={!isLimitedViewDelegate} />
      {!isLimitedViewDelegate && (
        <div className='grid gap-4 sm:grid-cols-2'>
          <InflowOutflowCard />
          <NetWorthTrendCard />
        </div>
      )}
      <AccountsBreakdown accounts={accounts} />
    </div>
  );
};

export default FinancialSummary;
