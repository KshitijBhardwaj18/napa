'use client';

import * as React from 'react';
import { Button } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/utils';
import { Filter, LucideIcon } from 'lucide-react';

export interface PillItem {
  value: string;
  label: string;
  icon?: LucideIcon;
  count: number;
}

interface PillsProps {
  pills: PillItem[];
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  headerLabel?: string;
  showHeader?: boolean;
}

export function Pills({
  pills,
  value,
  onValueChange,
  className,
  headerLabel = 'Filter By :',
  showHeader = true,
}: PillsProps) {
  const handlePillClick = (pillValue: string) => {
    if (onValueChange) {
      onValueChange(pillValue);
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      {showHeader && (
        <div className='flex items-center gap-2'>
          <Filter className='size-4 text-muted-foreground' />
          <span className='text-sm font-medium text-foreground'>{headerLabel}</span>
        </div>
      )}
      <div className='flex flex-wrap items-center gap-2'>
        {pills.map((pill) => {
          const Icon = pill.icon as LucideIcon;
          const isActive = value === pill.value;

          return (
            <Button
              key={pill.value}
              variant={isActive ? 'default' : 'outline'}
              size='sm'
              onClick={() => handlePillClick(pill.value)}
              className={cn(
                'h-auto rounded-md px-4 py-1.5 font-medium transition-colors shadow-none',
                isActive
                  ? 'bg-secondary text-primary-foreground hover:bg-secondary/90'
                  : 'bg-background text-primary hover:bg-accent hover:text-accent-foreground',
              )}
            >
              <div className='flex items-center gap-2 relative'>
                {pill.icon && <Icon className='size-4' />}
                <span>{pill.label}</span>
                <span
                  className={cn(
                    'ml-1 rounded-full px-2 py-0.5 text-xs font-semibold z-10',
                    isActive ? 'text-primary-foreground bg-white/15' : 'bg-gray-200 text-primary',
                  )}
                >
                  {pill.count}
                </span>
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
