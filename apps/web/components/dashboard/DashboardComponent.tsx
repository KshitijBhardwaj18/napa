'use client';
import React from 'react';
import { CustomTabs } from '../common/CustomTabs';
import FinancialSummary from './summary/FinancialSummary';
import FinancialAlerts from './alerts/FinancialAlerts';
import { CircleDollarSign, Info } from 'lucide-react';
import { useGetAccounts } from '@/queries';
import FirstTimeUserDashboard from './summary/FirstTimeUserDashboard';
import { DataLoader } from '../general/DataLoader';

const DashboardComponent = () => {
  const { data: accounts = [], isLoading } = useGetAccounts();

  const isFirstTimeUser = accounts.length === 0;

  if (isLoading) {
    return <DataLoader message='Loading financial summary...' />;
  }

  if (isFirstTimeUser) {
    return <FirstTimeUserDashboard />;
  }

  return (
    <div className='p-4'>
      <CustomTabs
        tabsListClassName='sticky top-0 bg-background z-50'
        defaultValue='financial-summary'
        tabs={[
          {
            label: 'Financial Summary',
            value: 'financial-summary',
            icon: CircleDollarSign,
            content: <FinancialSummary />,
          },
          {
            label: 'Financial Alerts',
            value: 'financial-alerts',
            icon: Info,
            content: <FinancialAlerts />,
          },
        ]}
      />
    </div>
  );
};

export default DashboardComponent;
