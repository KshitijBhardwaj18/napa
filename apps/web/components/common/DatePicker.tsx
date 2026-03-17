'use client';

import * as React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@repo/ui/components/popover';
import { Button } from '@repo/ui/components/button';
import { Calendar } from '@repo/ui/components/calendar';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@repo/ui/lib/utils';
import { format, isValid } from 'date-fns';
import { parseDateLocal } from '@/utils';

interface DatePickerProps {
  value?: string;
  onChange?: (date: string | undefined) => void;
  placeholder?: string;
  className?: string;
  text?: string;
  buttonClassName?: string;

  disabled?: boolean;
  allowClear?: boolean;
  minDate?: Date;
  maxDate?: Date;
}

const parseYYYYMMDD = (value?: string): Date | undefined => {
  if (!value) return undefined;
  const d = parseDateLocal(value);
  return isValid(d) ? d : undefined;
};

const toYYYYMMDD = (date: Date): string => format(date, 'yyyy-MM-dd');

export function DatePicker({
  value,
  onChange,
  placeholder = 'Select date',
  className,
  text,
  buttonClassName,
  disabled = false,
  allowClear = true,
  minDate,
  maxDate,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  const displayValue = value ? format(parseYYYYMMDD(value) ?? new Date(), 'MMM d, yyyy') : placeholder;

  const handleSelect = (date: Date | undefined) => {
    onChange?.(date ? toYYYYMMDD(date) : undefined);
    setOpen(false);
  };

  const handleClear = () => {
    onChange?.(undefined);
  };

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant='outline'
            id='date-picker'
            disabled={disabled}
            className={cn(
              'flex w-full min-w-fit font-normal justify-between gap-4 h-10 bg-input border-input shadow-none hover:bg-input/80',
              buttonClassName,
            )}
          >
            {displayValue}
            <CalendarIcon className='h-4 w-4' />
          </Button>
        </PopoverTrigger>

        <PopoverContent className='w-auto p-0' align='start'>
          <div className='flex flex-col gap-2 p-2'>
            {text && <span className='text-muted-foreground mb-1 text-center text-sm font-medium'>{text}</span>}

            <Calendar
              mode='single'
              endMonth={new Date(2100, 11)}
              selected={value ? parseYYYYMMDD(value) : undefined}
              onSelect={handleSelect}
              captionLayout='dropdown'
              disabled={(date) => {
                if (minDate && date < minDate) return true;
                if (maxDate && date > maxDate) return true;
                return false;
              }}
            />

            {allowClear && (
              <Button variant='ghost' size='sm' onClick={handleClear} type='button' disabled={disabled}>
                Clear
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
