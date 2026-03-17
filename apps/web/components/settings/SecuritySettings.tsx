'use client';

import React from 'react';
import SecurityStatusSection from './security-settings/SecurityStatusSection';
import ChangePasswordSection from './security-settings/ChangePasswordSection';
import TwoFactorAuthSection from './security-settings/TwoFactorAuthSection';
import SecurityTipsSection from './security-settings/SecurityTipsSection';
import { useAuth } from '@/contexts/AuthContext';
import { UserRoleEnum } from '@repo/shared-types/enums';

const SecuritySettings = () => {
  const auth = useAuth();
  const isDelegate = auth?.role === UserRoleEnum.DELEGATE;
  return (
    <div className='space-y-4 mt-4'>
      {!isDelegate && <SecurityStatusSection />}
      <ChangePasswordSection />
      <TwoFactorAuthSection />
      <SecurityTipsSection />
    </div>
  );
};

export default SecuritySettings;
