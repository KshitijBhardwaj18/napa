'use client';
import React from 'react';
import { CustomTabs } from '../common/CustomTabs';
import { ArrowLeftRight, HouseHeart, UserPen } from 'lucide-react';
import AccountManagement from './management/AccountManagement';
import AccountHealth from './health/AccountHealth';
import { useAuth } from '@/contexts/AuthContext';
import { DelegatePermissionLevelEnum, UserRoleEnum } from '@repo/shared-types/enums';
import AccountTransactions from './transactions/AccountTransactions';
import { useRedirect } from '@/hooks/useRedirect';

const AccountsComponent = () => {
  const { redirectToAddAccount } = useRedirect();

  const handleNewAccount = async () => {
    redirectToAddAccount();
  };

  const user = useAuth();

  const isLimitedViewDelegate =
    user?.role === UserRoleEnum.DELEGATE &&
    user?.delegate?.permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW;

  if (isLimitedViewDelegate) {
    return <AccountManagement handleNewAccount={handleNewAccount} />;
  }

  return (
    <div className='p-4'>
      <CustomTabs
        tabsListClassName='sticky top-0 z-50 bg-background'
        defaultValue='account-management'
        tabs={[
          {
            label: 'Account Management',
            value: 'account-management',
            icon: UserPen,
            content: <AccountManagement handleNewAccount={handleNewAccount} />,
          },
          {
            label: 'Account Health',
            icon: HouseHeart,
            value: 'account-health',
            content: <AccountHealth handleNewAccount={handleNewAccount} />,
          },
          {
            label: 'Account Transactions',
            icon: ArrowLeftRight,
            value: 'account-transactions',
            content: <AccountTransactions />,
          },
        ]}
      />
    </div>
  );
};

export default AccountsComponent;
