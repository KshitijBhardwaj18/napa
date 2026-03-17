'use client';

import React from 'react';
import { Eye, Bell, Building2, Check, X } from 'lucide-react';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { delegatePermissions, PermissionCategory } from '@/helpers/delegate.helpers';
import { DialogHeader, DialogTitle, DialogDescription } from '@repo/ui/components/dialog';
import { enumToText } from '@/utils';
import { cn } from '@repo/ui/lib/utils';
import { Button } from '@repo/ui/components/button';

interface PermissionsGridProps {
  permissionLevel: DelegatePermissionLevelEnum;
  onBack: () => void;
  onConfirm: () => void;
}

const CategoryIcon = ({ icon }: { icon: PermissionCategory['icon'] }) => {
  switch (icon) {
    case 'eye':
      return <Eye className='size-4' />;
    case 'bell':
      return <Bell className='size-4' />;
    case 'building':
      return <Building2 className='size-4' />;
    default:
      return null;
  }
};

const PermissionItem = ({ label, enabled }: { label: string; enabled: boolean }) => (
  <div className='flex flex-col border-r'>
    {/* Permission Label */}
    <div className='flex flex-1 items-center justify-between gap-1 border-b px-3 py-2 min-h-15'>
      <span className='text-sm text-secondary font-medium'>{label}</span>
    </div>
    {/* Permission Status */}
    <div className={cn('flex items-center justify-center py-3', enabled ? 'bg-green-100' : 'bg-gray-100')}>
      {enabled ? (
        <div className='flex size-6 items-center justify-center rounded-full bg-green-700'>
          <Check className='size-4 text-white' />
        </div>
      ) : (
        <div className='flex size-6 items-center justify-center rounded-full bg-gray-500'>
          <X className='size-4 text-white' />
        </div>
      )}
    </div>
  </div>
);

const PermissionsGrid = ({ permissionLevel, onBack, onConfirm }: PermissionsGridProps) => {
  const categories = delegatePermissions[permissionLevel];

  return (
    <>
      <DialogHeader>
        <DialogTitle>{enumToText(permissionLevel, false)} Delegate - Permissions</DialogTitle>
        <DialogDescription>
          Delegate is a trusted person who can help you monitor and manage your accounts.
        </DialogDescription>
      </DialogHeader>
      <div className='space-y-4'>
        {categories.map((category) => {
          // Split permissions into rows of 4
          const rows: (typeof category.permissions)[] = [];
          for (let i = 0; i < category.permissions.length; i += 4) {
            rows.push(category.permissions.slice(i, i + 4));
          }

          return (
            <div key={category.label} className='overflow-hidden rounded-lg border'>
              {/* Category Header */}
              <div className='flex items-center gap-2 bg-gray-200 px-4 py-2.5 text-sm font-semibold text-secondary'>
                <CategoryIcon icon={category.icon} />
                {category.label}
              </div>

              {/* Permissions Grid - Rows */}
              {rows.map((row, rowIndex) => (
                <div key={rowIndex} className='grid grid-cols-4 border-t first:border-t-0'>
                  {row.map((permission) => (
                    <PermissionItem key={permission.label} label={permission.label} enabled={permission.enabled} />
                  ))}
                </div>
              ))}
            </div>
          );
        })}
      </div>
      {permissionLevel === DelegatePermissionLevelEnum.EDIT_ACCESS && (
        <div className='font-medium bg-secondary/10 rounded-lg border border-secondary/20 p-4 text-sm text-primary'>
          Edit Access: Can update account details, but cannot add or remove accounts or delegates.
        </div>
      )}
      <div className='grid grid-cols-2 gap-2'>
        <Button type='button' variant='outline' onClick={onBack}>
          Back
        </Button>
        <Button type='button' onClick={onConfirm} disabled={!permissionLevel}>
          Confirm
        </Button>
      </div>
    </>
  );
};

export default PermissionsGrid;
