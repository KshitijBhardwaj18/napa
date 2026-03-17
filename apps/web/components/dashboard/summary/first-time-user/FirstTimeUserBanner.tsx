'use client';
import React from 'react';
import { Card, CardContent } from '@repo/ui/components/card';
import { CircleCheck } from 'lucide-react';
import NewAccountButton from '@/components/accounts/actions/NewAccountButton';
import { useRedirect } from '@/hooks/useRedirect';
import { useAuth } from '@/contexts/AuthContext';
import { DelegatePermissionLevelEnum, UserRoleEnum } from '@repo/shared-types/enums';

const FirstTimeUserBanner = () => {
  const user = useAuth();
  const { redirectToAddAccount } = useRedirect();

  const handleAddAccount = () => {
    redirectToAddAccount();
  };

  const isViewDelegate =
    user.role === UserRoleEnum.DELEGATE &&
    (user.delegate?.permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW ||
      user.delegate?.permissionLevel === DelegatePermissionLevelEnum.FULL_VIEW);

  const isFullAccessDelegate =
    user.role === UserRoleEnum.DELEGATE && user.delegate?.permissionLevel === DelegatePermissionLevelEnum.EDIT_ACCESS;

  return (
    <Card className='border-secondary/10 bg-secondary/5 shadow-none'>
      <CardContent>
        <div className='flex flex-col items-start gap-3'>
          <div className='flex flex-row items-center gap-3'>
            <div className='rounded-lg bg-primary p-3'>
              <CircleCheck className='size-6 text-background' />
            </div>

            <div className='flex-1 space-y-1'>
              <h2 className='text-xl font-bold text-primary'>
                Welcome to {isFullAccessDelegate ? 'the' : 'your'} Financial Dashboard
              </h2>
              <p className='font-medium'>
                Great start!{' '}
                {isViewDelegate
                  ? "Get complete view of the account owner's finances and monitor the financial health."
                  : `Add your financial accounts to get a complete view of ${isFullAccessDelegate ? "the account owner's" : 'your'} finances and track your financial health.`}
              </p>
            </div>
          </div>
          <NewAccountButton
            onClick={handleAddAccount}
            text={`Add ${isFullAccessDelegate ? "User's" : 'your'} First Account`}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default FirstTimeUserBanner;
