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
import { DialogDescription, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import { useAuth } from '@/contexts/AuthContext';

interface AccessLevelProps {
  permissionLevel: DelegatePermissionLevelEnum | null;
  onPermissionLevelChange: (level: DelegatePermissionLevelEnum) => void;
  onBack: () => void;
  onContinue: () => void;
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

const AccessLevel = ({ permissionLevel, onPermissionLevelChange, onBack, onContinue }: AccessLevelProps) => {
  const user = useAuth();
  return (
    <>
      <DialogHeader>
        <DialogTitle>Invite a Trusted Delegate</DialogTitle>
        <DialogDescription>
          Delegate is a trusted person who can help you monitor and manage your accounts.
        </DialogDescription>
      </DialogHeader>
      <div className='rounded-lg border border-secondary/20 bg-secondary/10 p-4 text-sm text-primary'>
        <strong>Important:</strong> Choose the level of access that matches how much information you want to share. You
        can always change this later.
      </div>

      <RadioGroup
        value={permissionLevel ?? undefined}
        onValueChange={(value) => onPermissionLevelChange(value as DelegatePermissionLevelEnum)}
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

      <div className='grid grid-cols-2 gap-2'>
        <Button type='button' variant='outline' onClick={onBack}>
          Back
        </Button>
        <Button type='button' onClick={onContinue} disabled={!permissionLevel}>
          Continue
        </Button>
      </div>
    </>
  );
};

export default AccessLevel;
