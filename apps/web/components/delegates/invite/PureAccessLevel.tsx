'use client';

import React from 'react';
import { Info } from 'lucide-react';
import { DelegatePermissionLevelEnum, UserRoleEnum } from '@repo/shared-types/enums';
import { Button } from '@repo/ui/components/button';
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group';
import { Label } from '@repo/ui/components/label';
import { cn } from '@repo/ui/lib/utils';
import CustomTooltip from '@/components/CustomTooltip';
import { delegateTooltipContent } from '@/helpers/delegate.helpers';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import { useUpdateDelegate } from '@/queries/delegate';
import LoadingButton from '@/components/general/LoadingButton';
import { DelegateType } from '@repo/shared-types/types';
import { useAuth } from '@/contexts/AuthContext';
import AlertMessage from '@/components/general/AlertMessage';

interface AccessLevelProps {
  open: boolean;
  onClose: () => void;
  permissionLevel: DelegatePermissionLevelEnum | null;
  setPermissionLevel: (level: DelegatePermissionLevelEnum | null) => void;
  delegate: DelegateType;
}

const ACCESS_LEVEL_OPTIONS = [
  {
    value: DelegatePermissionLevelEnum.LIMITED_VIEW,
    label: 'Limited View',
    description: 'Perfect for family members who just want to check in occasionally.',
  },
  {
    value: DelegatePermissionLevelEnum.FULL_VIEW,
    label: 'Full View',
    description: 'Great for adult children or caregivers who help monitor your finances.',
  },
  {
    value: DelegatePermissionLevelEnum.EDIT_ACCESS,
    label: 'Edit Access',
    description: 'Best for trusted people who help keep your information up to date and complete.',
  },
];

const PureAccessLevel = ({ open, onClose, permissionLevel, setPermissionLevel, delegate }: AccessLevelProps) => {
  const { mutate: updateDelegate, isPending: isUpdatingDelegate, error: updateDelegateError } = useUpdateDelegate();
  const user = useAuth();

  const handleSaveChanges = () => {
    if (!permissionLevel) return;
    updateDelegate(
      { delegateId: delegate.id, delegate: { permissionLevel } },
      {
        onSuccess: () => {
          onClose();
          setPermissionLevel(null);
        },
      },
    );
  };
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent onInteractOutside={(e) => e.preventDefault()} showCloseButton={false} className='max-w-3xl'>
        <DialogHeader>
          <DialogTitle>
            Change Access Level for {delegate.user?.firstName} {delegate.user?.lastName}
          </DialogTitle>
          <DialogDescription>Select a new access level for this delegate. You can modify it anytime.</DialogDescription>
        </DialogHeader>

        <RadioGroup
          value={permissionLevel ?? undefined}
          onValueChange={(value) => setPermissionLevel(value as DelegatePermissionLevelEnum)}
          className='space-y-3'
        >
          {ACCESS_LEVEL_OPTIONS.map((option) => {
            if (user.role === UserRoleEnum.DELEGATE && option.value === DelegatePermissionLevelEnum.EDIT_ACCESS)
              return null;
            return (
              <Label
                key={option.value}
                htmlFor={option.value}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors border-primary/40',
                )}
              >
                <RadioGroupItem value={option.value} id={option.value} className='mt-0.5' />
                <div className='flex flex-col gap-1'>
                  <span className='flex items-center gap-2 font-medium'>
                    {option.label}
                    <CustomTooltip className='max-w-[200px]' content={delegateTooltipContent[option.value]}>
                      <Info className='size-3.5 text-muted-foreground' />
                    </CustomTooltip>
                  </span>
                  <span className='text-sm font-normal text-muted-foreground'>{option.description}</span>
                </div>
              </Label>
            );
          })}
        </RadioGroup>

        {updateDelegateError && <AlertMessage message={updateDelegateError.message} variant='destructive' />}

        <div className='grid grid-cols-2 gap-2'>
          <Button type='button' variant='outline' onClick={onClose}>
            Back
          </Button>
          <LoadingButton
            type='button'
            onClick={handleSaveChanges}
            disabled={!permissionLevel || isUpdatingDelegate}
            isLoading={isUpdatingDelegate}
          >
            Save Changes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PureAccessLevel;
