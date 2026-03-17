import React from 'react';
import ConnectPlaid from '@/components/accounts/plaid/ConnectPlaid';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Add Plaid Account',
  description: 'Add a Plaid account to your account',
};

const AddPlaidAccountPage = () => {
  return (
    <div className='flex flex-1 justify-center items-center py-10'>
      <ConnectPlaid />;
    </div>
  );
};

export default AddPlaidAccountPage;
