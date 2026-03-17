import React from 'react';
import NewAccountButton from '../actions/NewAccountButton';
import HealthDistribution from './HealthDistribution';
import ActionableRecomm from './ActionableRecomm';

interface AccountHealthProps {
  handleNewAccount: () => void;
}

const AccountHealth = ({ handleNewAccount }: AccountHealthProps) => {
  return (
    <div className='space-y-4 mt-2'>
      <div className='flex items-center justify-between'>
        <p className='text-2xl font-semibold text-primary tracking-tight'>Account Health Overview</p>
        <div className='flex items-center gap-2'>
          <NewAccountButton onClick={handleNewAccount} />
        </div>
      </div>
      <div className='space-y-4'>
        <HealthDistribution />
        <ActionableRecomm />
      </div>
    </div>
  );
};

export default AccountHealth;
