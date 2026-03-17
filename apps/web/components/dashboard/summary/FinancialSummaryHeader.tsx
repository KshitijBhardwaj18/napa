'use client';

import React from 'react';
import DownloadReportCard from '../DownloadReportCard';
import { useAuth } from '@/contexts/AuthContext';
import { DelegatePermissionLevelEnum, UserRoleEnum } from '@repo/shared-types/enums';

const FinancialSummaryHeader = () => {
  const user = useAuth();
  const isLimitedViewDelegate =
    user.role === UserRoleEnum.DELEGATE && user.delegate?.permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW;
  return (
    <div className='space-y-4'>
      {/* Download Card */}
      {!isLimitedViewDelegate && <DownloadReportCard />}

      {/* Financial Summary Title + Disclaimer */}
      <div className='space-y-2'>
        <p className='text-xl text-primary font-semibold'>Financial Summary</p>
        <div className='bg-secondary/5 border-secondary/20 text-sm p-4 rounded-lg border'>
          This information is for educational/informational purposes only and does not constitute financial, investment,
          or tax advice. No recommendation to buy, sell, or hold any security or product is made or implied.
        </div>
      </div>
    </div>
  );
};

export default FinancialSummaryHeader;
