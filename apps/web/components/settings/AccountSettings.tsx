'use client';

import React from 'react';
import { ProfileChangeHistory } from './account-settings/ProfileChangeHistory';
import { NotificationPreferences } from './account-settings/NotificationPreferences';
import { DelegateNotificationPreferences } from './account-settings/DelegateNotificationPreferences';
import { DelegateAccessRestrictions } from './account-settings/DelegateAccessRestrictions';
import LogoutComponent from './account-settings/LogoutComponent';
import UserProfile from './account-settings/UserProfile';
import LegalAndPrivacyInformation from './account-settings/LegalAndPrivacyInformation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRoleEnum } from '@repo/shared-types/enums';
import DeleteAccountSection from './account-settings/DeleteAccountSection';

const AccountSettings = () => {
  const auth = useAuth();
  const isDelegate = auth?.role === UserRoleEnum.DELEGATE;
  return (
    <div className='space-y-4 mt-4'>
      <UserProfile />
      {!isDelegate && <ProfileChangeHistory />}
      <NotificationPreferences />
      {isDelegate && (
        <>
          <DelegateNotificationPreferences />
          <DelegateAccessRestrictions />
        </>
      )}
      <LegalAndPrivacyInformation />
      <LogoutComponent />
      <DeleteAccountSection />
    </div>
  );
};

export default AccountSettings;
