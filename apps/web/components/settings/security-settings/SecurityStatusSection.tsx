'use client';

import React from 'react';
import { Lock, QrCode, Loader2, ShieldPlus } from 'lucide-react';
import { useSecurityStatus } from '@/queries/settings';
import { PasswordStrengthEnum } from '@repo/shared-types/enums';

const SecurityStatusSection: React.FC = () => {
  const { data: securityStatus, isLoading } = useSecurityStatus();

  const isTwoFAEnabled = securityStatus?.twoFactorEnabled ?? false;
  const passwordStrength = securityStatus?.passwordStrength ?? PasswordStrengthEnum.STRONG;

  const getPasswordLabel = () => {
    switch (passwordStrength) {
      case PasswordStrengthEnum.WEAK:
        return 'Weak';
      case PasswordStrengthEnum.MEDIUM:
        return 'Medium';
      case PasswordStrengthEnum.STRONG:
      default:
        return 'Strong';
    }
  };

  return (
    <div className='rounded-lg bg-secondary/5 p-4 space-y-4'>
      <div className='flex items-center gap-2 text-primary font-semibold'>
        <ShieldPlus className='size-5' />
        <span>Security Status</span>
      </div>

      <div className='grid grid-cols-2 gap-4'>
        <div className='flex flex-col justify-center rounded-lg bg-card px-4 py-3 border'>
          <div className='flex items-center gap-3'>
            <span className='flex items-center justify-center rounded-md bg-green-100 text-green-600 size-10'>
              <Lock className='size-4' />
            </span>
            <div className='flex flex-col'>
              <span className='text-sm text-muted-foreground font-medium'>Password Protection</span>
              <span className='font-semibold text-foreground'>
                {isLoading ? <Loader2 className='size-4 animate-spin' /> : getPasswordLabel()}
              </span>
            </div>
          </div>
        </div>

        <div className='flex flex-col justify-center rounded-lg bg-card px-4 py-3 border'>
          <div className='flex items-center gap-3'>
            <span className='flex items-center justify-center rounded-md bg-green-100 text-green-600 size-10'>
              <QrCode className='size-4' />
            </span>
            <div className='flex flex-col'>
              <span className='text-sm text-muted-foreground font-medium'>Two-Factor Authentication</span>
              <span className='font-semibold text-foreground'>
                {isLoading ? <Loader2 className='size-4 animate-spin' /> : isTwoFAEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityStatusSection;
