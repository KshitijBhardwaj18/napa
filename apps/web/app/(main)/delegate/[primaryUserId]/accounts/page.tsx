import React from 'react';
import { Metadata } from 'next';
import AccountsComponent from '@/components/accounts/AccountsComponent';

export const metadata: Metadata = {
  title: 'Accounts | Sentinel',
  description: 'Accounts | Sentinel',
};

const AccountsPage = () => {
  return <AccountsComponent />;
};

export default AccountsPage;
