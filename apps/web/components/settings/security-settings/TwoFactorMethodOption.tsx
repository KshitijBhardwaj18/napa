'use client';

import React from 'react';
import { Switch } from '@repo/ui/components/switch';
import { Label } from '@repo/ui/components/label';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';

interface TwoFactorMethodOptionProps {
  method: AuthenticationMethodEnum;
  title: string;
  description: string;
  isEnabled: boolean;
  isActive: boolean;
  disabled?: boolean;
  onToggle: (checked: boolean) => void;
}

export const TwoFactorMethodOption: React.FC<TwoFactorMethodOptionProps> = ({
  title,
  description,
  isEnabled,
  isActive,
  disabled,
  onToggle,
}) => {
  return (
    <div className='bg-secondary/10 p-4 rounded-lg border'>
      <div className='flex items-start justify-between gap-4'>
        <div className='space-y-1'>
          <Label className='text-base font-semibold'>{title}</Label>
          <p className='text-sm text-foreground'>{description}</p>
        </div>
        <Switch checked={isActive} onCheckedChange={onToggle} disabled={!isEnabled || disabled} />
      </div>
    </div>
  );
};
