'use client';

import React from 'react';
import { getAssetsBreakdown, getLiabilitiesBreakdown } from '@/helpers/dashboard.helper';
import AssetsBreakdown from './accounts-breakdown/AssetsBreakdown';
import LiabilitiesBreakdown from './accounts-breakdown/LiabilitiesBreakdown';
import { AccountType } from '@repo/shared-types/types';

const AccountsBreakdown = ({ accounts }: { accounts: AccountType[] }) => {
  const assetBuckets = getAssetsBreakdown(accounts);
  const liabilityBuckets = getLiabilitiesBreakdown(accounts);

  return (
    <div className='space-y-4'>
      <p className='text-xl text-primary font-semibold'>Accounts Breakdown</p>
      <AssetsBreakdown buckets={assetBuckets} />
      <LiabilitiesBreakdown buckets={liabilityBuckets} />
    </div>
  );
};

export default AccountsBreakdown;
