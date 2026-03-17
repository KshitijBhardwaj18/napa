import { Metadata } from 'next';
import React from 'react';
import ManualAddComponent from '@/components/accounts/manual/ManualAddComponent';

export const metadata: Metadata = {
  title: 'Add Manual Account',
  description: 'Add a manual account to your account',
};

const AddManualAccountPage = () => {
  return (
    <div className='flex flex-1 justify-center'>
      <ManualAddComponent />
    </div>
  );
};

export default AddManualAccountPage;
