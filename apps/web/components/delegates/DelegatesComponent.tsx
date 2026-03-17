import React from 'react';
import DelegatesList from './DelegatesList';

const DelegatesComponent = () => {
  return (
    <div className='p-4 space-y-4'>
      <div className='space-y-4 tracking-tight'>
        <h1 className='text-2xl font-bold text-primary'>Trusted Delegates</h1>
        <div className='bg-secondary/10 rounded-xl p-4 border border-secondary/20 space-y-2'>
          <p className='font-bold text-primary'>What are delegates?</p>
          <div>
            <p>
              Delegates are trusted family members or caregivers who can help you keep an eye on your finances. They
              might be your adult children, a trusted friend, or a financial advisor.
            </p>
            <p>You decide how much of your financial information each one of your delegates sees.</p>
          </div>
          <div className='mt-4'>
            <p className='text-sm'>
              All delegate invitations are sent with a secure invitation link for your protection.
            </p>
            <p className='text-sm'>You can assign up to 5 trusted delegates to help monitor your accounts.</p>
          </div>
        </div>
      </div>
      <DelegatesList />
    </div>
  );
};

export default DelegatesComponent;
