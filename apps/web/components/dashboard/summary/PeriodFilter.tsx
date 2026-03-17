'use client';

import React from 'react';
import { Button } from '@repo/ui/components/button';
import { Popover, PopoverContent, PopoverTrigger } from '@repo/ui/components/popover';
import { ChevronDown } from 'lucide-react';
import { PeriodFilterEnum } from '@repo/shared-types/enums';
import { enumToText } from '@/utils';
import { cn } from '@repo/ui/lib/utils';

interface PeriodFilterProps {
  value: PeriodFilterEnum;
  onChange: (period: PeriodFilterEnum) => void;
}

const PeriodFilter = ({ value, onChange }: PeriodFilterProps) => {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild className='bg-input rounded-xl border-input hover:bg-input/80'>
        <Button variant='outline' className='flex items-center gap-4 px-3'>
          {enumToText(value, false)}
          <ChevronDown className='size-4 text-foreground/40' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-52 p-2 shadow-xs' align='end'>
        <div className='flex flex-col gap-2 h-full'>
          {Object.values(PeriodFilterEnum).map((option) => (
            <Button
              key={option}
              variant={option === value ? 'secondary' : 'ghost'}
              className={cn('w-full justify-start border-2 py-5 px-3 rounded-lg', option === value && 'border-none')}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {enumToText(option, false)}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default PeriodFilter;
