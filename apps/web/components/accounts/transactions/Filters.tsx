'use client';

import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { MultiSelect } from '@repo/ui/components/multi-select';
import { DateRangePicker } from '@/components/common/DateRangePicker';
import { Input } from '@repo/ui/components/input';
import { Switch } from '@repo/ui/components/switch';
import { Label } from '@repo/ui/components/label';
import { Checkbox } from '@repo/ui/components/checkbox';
import { Button } from '@repo/ui/components/button';
import { Popover, PopoverContent, PopoverTrigger } from '@repo/ui/components/popover';
import { ChevronDown } from 'lucide-react';
import { accountTypeGroups } from '@/constants/mapping';
import { AccountTransactionFiltersInput } from '@repo/shared-types/types';
import { Card, CardContent } from '@repo/ui/components/card';
import { AccountTypeEnum } from '@repo/shared-types/enums';
import { useCategories } from '@/queries/transactions';
import { enumToText } from '@/utils';

const accountTypeOptions = accountTypeGroups
  .filter((group) => group.value !== AccountTypeEnum.OTHER)
  .map((group) => ({
    label: group.label,
    value: group.value,
  }));

interface FiltersProps {
  filters?: AccountTransactionFiltersInput;
  onFiltersChange?: (filters: AccountTransactionFiltersInput) => void;
}

const Filters = ({ filters, onFiltersChange }: FiltersProps) => {
  const { data: categories } = useCategories();
  const dateRange = useMemo(() => {
    return filters?.fromDate && filters?.toDate
      ? {
          from: new Date(filters.fromDate),
          to: new Date(filters.toDate),
        }
      : undefined;
  }, [filters]);
  const [amountRangePopoverOpen, setAmountRangePopoverOpen] = useState(false);
  const [travelMode, setTravelMode] = useState(false);
  const [localAmountRange, setLocalAmountRange] = useState<{ min?: number; max?: number }>({
    min: filters?.minAmount,
    max: filters?.maxAmount,
  });
  const [isAllAmountRange, setIsAllAmountRange] = useState(!filters?.minAmount && !filters?.maxAmount);

  const handleAmountRangeChange = () => {
    if (isAllAmountRange) {
      onFiltersChange?.({
        ...filters,
        minAmount: undefined,
        maxAmount: undefined,
      });
      setLocalAmountRange({});
    } else {
      setIsAllAmountRange(false);
      onFiltersChange?.({
        ...filters,
        minAmount: localAmountRange.min || undefined,
        maxAmount: localAmountRange.max || undefined,
      });
    }
    setAmountRangePopoverOpen(false);
  };

  const handleDateRangeChange = (range: DateRange | undefined) => {
    onFiltersChange?.({
      ...filters,
      fromDate: range?.from ? new Date(range.from).toISOString() : undefined,
      toDate: range?.to ? new Date(range.to).toISOString() : undefined,
    });
  };

  const getAmountRangeDisplayText = (): string => {
    if (!filters?.minAmount && !filters?.maxAmount) {
      return 'All';
    }
    const min = filters.minAmount;
    const max = filters.maxAmount;
    if (min && max) {
      return `$${min} - $${max}`;
    }
    if (min) {
      return `$${min}+`;
    }
    if (max) {
      return `Up to $${max}`;
    }
    return 'All';
  };

  const handleTravelModeChange = (checked: boolean) => {
    setTravelMode(checked);
    // Travel mode is typically a UI state, but you can add it to filters if needed
  };

  return (
    <Card className='shadow-none'>
      <CardContent>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          {/* Top Row */}
          <div className='space-y-2'>
            <Label>Search Transaction</Label>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
              <Input
                type='text'
                placeholder='Search transactions...'
                value={filters?.searchQuery}
                onChange={(e) => onFiltersChange?.({ ...filters, searchQuery: e.target.value })}
                className='pl-9 bg-white border-gray-200'
              />
            </div>
          </div>

          <div className='space-y-2'>
            <Label>Category</Label>
            <MultiSelect
              options={
                categories?.map((category) => ({ label: enumToText(category.category), value: category.category })) ||
                []
              }
              onValueChange={(values) => onFiltersChange?.({ ...filters, categories: values })}
              defaultValue={filters?.categories || []}
              className='w-full'
              placeholder='All Categories'
              maxCount={1}
              disableSelectAll={true}
            />
          </div>

          <div className='space-y-2'>
            <Label>Account Type</Label>
            <MultiSelect
              options={accountTypeOptions}
              onValueChange={(values) => onFiltersChange?.({ ...filters, accountTypes: values })}
              defaultValue={filters?.accountTypes || []}
              className='w-full'
              placeholder='All Accounts'
              maxCount={1}
              disableSelectAll={true}
            />
          </div>

          {/* Bottom Row */}
          <div className='space-y-2'>
            <Label>Date Range</Label>
            <DateRangePicker
              buttonClassName='border-gray-200 bg-white hover:bg-white'
              value={dateRange}
              onChange={handleDateRangeChange}
              placeholder='Date From ~ Date To'
            />
          </div>

          <div className='space-y-2'>
            <Label>Amount Range</Label>
            <Popover open={amountRangePopoverOpen} onOpenChange={setAmountRangePopoverOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant='outline'
                  className='w-full justify-between h-10 border-gray-200 bg-white hover:bg-white'
                >
                  {getAmountRangeDisplayText()}
                  <ChevronDown className='h-4 w-4 opacity-50' />
                </Button>
              </PopoverTrigger>
              <PopoverContent className='w-90' align='start'>
                <div className='flex flex-col gap-3'>
                  <div className='flex items-center gap-2'>
                    <Checkbox
                      id='all-amount-range'
                      checked={isAllAmountRange}
                      onCheckedChange={() => {
                        setIsAllAmountRange(!isAllAmountRange);
                      }}
                    />
                    <Label htmlFor='all-amount-range' className='cursor-pointer font-normal'>
                      All amount range
                    </Label>
                  </div>
                  <div className='grid grid-cols-2 gap-2'>
                    <div className='flex flex-col gap-1'>
                      <Label htmlFor='min-amount' className='text-xs font-normal'>
                        Min Amount
                      </Label>
                      <Input
                        id='min-amount'
                        type='number'
                        placeholder='Enter Min Amount'
                        value={localAmountRange.min}
                        onChange={(e) => setLocalAmountRange({ ...localAmountRange, min: parseFloat(e.target.value) })}
                        disabled={isAllAmountRange}
                        className='bg-white border-gray-200'
                      />
                    </div>
                    <div className='flex flex-col gap-1'>
                      <Label htmlFor='max-amount' className='text-xs font-normal'>
                        Max Amount
                      </Label>
                      <Input
                        id='max-amount'
                        type='number'
                        placeholder='Enter Max Amount'
                        value={localAmountRange.max}
                        onChange={(e) => setLocalAmountRange({ ...localAmountRange, max: parseFloat(e.target.value) })}
                        disabled={isAllAmountRange}
                        className='bg-white border-gray-200'
                      />
                    </div>
                  </div>
                  <span className='text-sm font-medium text-muted-foreground'>
                    Leave Min or Max empty to apply no limit.
                  </span>
                  <Button
                    variant='default'
                    onClick={() => handleAmountRangeChange()}
                    className='w-full bg-primary text-primary-foreground hover:bg-primary/90'
                  >
                    Set Amount Range
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* <div className='flex flex-col gap-1 bg-secondary/5 p-2 rounded-md border border-secondary/10'>
            <div className='flex flex-col gap-1'>
              <div className='flex items-center gap-2'>
                <Switch
                  className='data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-muted-foreground/60'
                  checked={travelMode}
                  onCheckedChange={handleTravelModeChange}
                />
                <Label className='text-sm font-medium text-foreground'>Travel Mode</Label>
              </div>
              <span className='text-xs font-medium'>
                Note: Please turn on travel mode to avoid unnecessary alerts when you are traveling.
              </span>
            </div>
          </div> */}
        </div>
      </CardContent>
    </Card>
  );
};

export default Filters;
