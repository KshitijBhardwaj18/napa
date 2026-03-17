'use client';

import React from 'react';
import { Eye, Bell, Building2, Check, X, Info } from 'lucide-react';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { delegatePermissions, PermissionCategory } from '@/helpers/delegate.helpers';
import { cn } from '@repo/ui/lib/utils';
import CustomTooltip from '@/components/CustomTooltip';
import { TooltipProvider } from '@repo/ui/components/tooltip';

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

const PermissionItem = ({ label, enabled, tooltip }: { label: string; enabled: boolean; tooltip?: string }) => (
  <div className='flex flex-col border-r'>
    {/* Permission Label */}
    <div className='flex flex-1 items-center gap-1 border-b px-3 py-2 min-h-15 justify-center'>
      <span className='text-sm text-secondary font-medium'>{label}</span>
      {tooltip && (
        <CustomTooltip content={tooltip} className='max-w-fit'>
          <Info className='size-3.5 text-muted-foreground shrink-0 cursor-help' />
        </CustomTooltip>
      )}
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

export const PermissionsGridDisplay = ({ permissionLevel }: { permissionLevel: DelegatePermissionLevelEnum }) => {
  const categories = delegatePermissions[permissionLevel];

  return (
    <TooltipProvider>
      <div className='space-y-4'>
        {categories.map((category) => {
          // Split permissions into rows of 4
          const rows: (typeof category.permissions)[] = [];
          for (let i = 0; i < category.permissions.length; i += 4) {
            rows.push(category.permissions.slice(i, i + 4));
          }

          return (
            <div key={category.label} className='overflow-hidden border'>
              {/* Category Header */}
              <div className='flex items-center gap-2 bg-gray-200 px-4 py-2.5 text-sm font-semibold text-secondary'>
                <CategoryIcon icon={category.icon} />
                {category.label}
              </div>

              {/* Permissions Grid - Rows */}
              {rows.map((row, rowIndex) => (
                <div key={rowIndex} className='grid grid-cols-4 border-t first:border-t-0'>
                  {row.map((permission) => (
                    <PermissionItem
                      key={permission.label}
                      label={permission.label}
                      enabled={permission.enabled}
                      tooltip={permission.tooltip}
                    />
                  ))}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </TooltipProvider>
  );
};
