'use client';

import React from 'react';
import FirstTimeUserBanner from './first-time-user/FirstTimeUserBanner';
import GettingStartedSection from './first-time-user/GettingStartedSection';
import FinancialSummaryHeader from './FinancialSummaryHeader';
import TopMetrics from './TopMetrics';
import { useAuth } from '@/contexts/AuthContext';
import { DelegatePermissionLevelEnum, UserRoleEnum } from '@repo/shared-types/enums';
import EmptyMessage from '@/components/general/EmptyMessage';
import { FolderX } from 'lucide-react';

const FirstTimeUserDashboard = () => {
  const user = useAuth();
  const isViewOnly =
    user?.role === UserRoleEnum.DELEGATE &&
    (user?.delegate?.permissionLevel === DelegatePermissionLevelEnum.FULL_VIEW ||
      user?.delegate?.permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW);
  return (
    <div className='space-y-6 p-4'>
      <FirstTimeUserBanner />
      <FinancialSummaryHeader />
      <TopMetrics />
      {isViewOnly ? (
        <EmptyMessage
          icon={<FolderX className='size-20 text-muted-foreground shrink-0' strokeWidth={2} />}
          message='No accounts have been added yet.'
        />
      ) : (
        <GettingStartedSection />
      )}
    </div>
  );
};

export default FirstTimeUserDashboard;
