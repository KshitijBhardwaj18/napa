'use client';

import { Button } from '@repo/ui/components/button';
import { Popover, PopoverContent, PopoverTrigger } from '@repo/ui/components/popover';
import { Check } from 'lucide-react';
import React from 'react';

import { useFontScale } from '@/contexts/FontScale';
import { cn } from '@repo/ui/lib/utils';

type FontSizeOption = {
  value: 'small' | 'medium' | 'large';
  label: string;
  description: string;
};

const fontSizeOptions: FontSizeOption[] = [
  { value: 'small', label: 'Small', description: 'Compact view' },
  { value: 'medium', label: 'Medium', description: 'Standard size' },
  { value: 'large', label: 'Large', description: 'Easier to read' },
];

const FontChangePopover = () => {
  const { scale, setScale } = useFontScale();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='tertiary' size='lg' className='border-2 font-bold tracking-tight'>
          Tt &nbsp; Text Size
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-72 space-y-4' align='end'>
        <h3 className='text-lg font-semibold text-primary'>Choose Text Size</h3>

        <div className='flex flex-col gap-3'>
          {fontSizeOptions.map((option) => {
            const isSelected = scale === option.value;
            return (
              <button
                key={option.value}
                onClick={() => setScale(option.value)}
                className={cn(
                  'relative flex flex-col items-start rounded-xl border-2 px-4 py-3 text-left transition-all',
                  isSelected
                    ? 'border-secondary bg-secondary/10'
                    : 'border-border bg-white hover:border-secondary hover:bg-secondary/10',
                )}
              >
                <span className={cn('font-medium', isSelected ? 'text-primary' : 'text-foreground')}>
                  {option.label}
                </span>
                <span className='text-sm text-muted-foreground'>{option.description}</span>

                {isSelected && (
                  <div className='absolute right-3 top-1/2 -translate-y-1/2'>
                    <div className='flex h-6 w-6 items-center justify-center rounded-full bg-secondary'>
                      <Check className='h-4 w-4 text-secondary-foreground' strokeWidth={3} />
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className='rounded-lg bg-secondary/10 px-3 py-2.5'>
          <p className='text-sm text-primary'>💡 The selected text size will apply across all pages</p>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default FontChangePopover;
