'use client';

import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { DelegateInvitationInput } from '@repo/shared-types/types';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { DialogHeader, DialogTitle, DialogDescription } from '@repo/ui/components/dialog';
import { Button } from '@repo/ui/components/button';
import { Alert, AlertDescription } from '@repo/ui/components/alert';
import CustomTooltip from '@/components/CustomTooltip';
import { delegateTooltipContent } from '@/helpers/delegate.helpers';
import { enumToText } from '@/utils';
import LoadingButton from '@/components/general/LoadingButton';
import AlertMessage from '@/components/general/AlertMessage';
import { Checkbox } from '@repo/ui/components/checkbox';

interface FinalConfirmationProps {
  onBack: () => void;
  onConfirm: () => void;
  invitationData: DelegateInvitationInput;
  permissionLevel: DelegatePermissionLevelEnum;
  isPending: boolean;
  isEdit: boolean;
  error?: string | null;
}

const FinalConfirmation = ({
  onBack,
  onConfirm,
  invitationData,
  permissionLevel,
  isPending,
  isEdit,
  error,
}: FinalConfirmationProps) => {
  const fullName = `${invitationData.firstName} ${invitationData.lastName}`.trim();
  const accessLevelText = enumToText(permissionLevel, false);

  const [isAuthorized, setIsAuthorized] = useState(false);

  return (
    <>
      <DialogHeader>
        <DialogTitle>Invite a Trusted Delegate</DialogTitle>
        <DialogDescription>
          Delegate is a trusted person who can help you monitor and manage your accounts.
        </DialogDescription>
      </DialogHeader>

      <Alert className='border bg-green-50'>
        <AlertDescription className='text-primary'>
          <strong>Ready to Send Invitation</strong>
          We&apos;ll send a secure email to {invitationData.email} with an invitation link and instructions.
        </AlertDescription>
      </Alert>

      <div className='space-y-4 rounded-lg border bg-card p-4'>
        <h3 className='text-lg font-semibold text-primary'>Invitation Summary</h3>
        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <p className='font-medium text-primary'>Delegate Name</p>
            <p className='text-sm font-medium'>{fullName}</p>
          </div>
          <div className='flex items-center justify-between'>
            <p className='font-medium text-primary'>Delegate Email</p>
            <p className='text-sm font-medium'>{invitationData.email}</p>
          </div>
          <div className='flex items-center justify-between'>
            <p className='font-medium text-primary'>Delegate Phone Number</p>
            <p className='text-sm font-medium'>{invitationData.phoneNumber}</p>
          </div>
          <div className='flex items-center justify-between'>
            <p className='font-medium text-primary'>Relation</p>
            <p className='text-sm font-medium'>{invitationData.relationship}</p>
          </div>
          <div className='flex items-center justify-between'>
            <p className='font-medium text-primary'>Access Level</p>
            <div className='flex items-center gap-2'>
              <p className='text-sm font-medium'>{accessLevelText}</p>
              <CustomTooltip className='max-w-[200px]' content={delegateTooltipContent[permissionLevel]}>
                <Info className='size-3.5 text-muted-foreground' />
              </CustomTooltip>
            </div>
          </div>
        </div>
      </div>

      <div className='flex items-center gap-2'>
        <Checkbox
          checked={isAuthorized}
          onCheckedChange={(checked) => setIsAuthorized(checked === 'indeterminate' ? false : checked)}
        />
        <p className='font-semibold'>I authorize {fullName} to view my financial accounts in Sentinel.</p>
      </div>

      {error && <AlertMessage message={error} variant='destructive' />}

      <div className='grid grid-cols-2 gap-2'>
        <Button type='button' variant='outline' onClick={onBack}>
          Back
        </Button>
        <LoadingButton type='button' onClick={onConfirm} isLoading={isPending} disabled={!isAuthorized || isPending}>
          {isEdit ? 'Re-Send Invitation' : 'Send Invitation'}
        </LoadingButton>
      </div>
    </>
  );
};

export default FinalConfirmation;
