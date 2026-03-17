'use client';

import { Button } from '@repo/ui/components/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@repo/ui/components/card';
import { cn } from '@repo/ui/lib/utils';
import { ChevronRight, Landmark } from 'lucide-react';
import { accountTypeGroups } from '@/constants/mapping';
import { AccountSubtypeEnum } from './ManualAddComponent';
import { AccountTypeEnum } from '@repo/shared-types/enums';

interface SubTypeSelectionProps {
  selectedType: AccountTypeEnum;
  selectedSubtype: AccountSubtypeEnum | undefined;
  onSubtypeSelect: (subtype: AccountSubtypeEnum) => void;
  onBack: () => void;
  onContinue: () => void;
}

const SubTypeSelection = ({
  selectedType,
  selectedSubtype,
  onSubtypeSelect,
  onBack,
  onContinue,
}: SubTypeSelectionProps) => {
  const typeConfig = accountTypeGroups.find((group) => group.value === selectedType);
  const subtypes = typeConfig?.types ?? [];
  const Icon = typeConfig?.icon ?? Landmark;

  const getTypeText = () => {
    if (selectedType === AccountTypeEnum.BANK) {
      return 'bank account';
    } else if (selectedType === AccountTypeEnum.INVESTMENT) {
      return 'investment account';
    } else if (selectedType === AccountTypeEnum.LIABILITY) {
      return 'liability account';
    } else if (selectedType === AccountTypeEnum.INSURANCE) {
      return 'life insurance account';
    } else if (selectedType === AccountTypeEnum.REAL_ESTATE) {
      return 'real estate account';
    } else if (selectedType === AccountTypeEnum.INVESTMENT_PRETAX) {
      return 'investment pre-tax account';
    }
    return typeConfig?.label ?? '';
  };

  return (
    <Card className='w-full'>
      <CardHeader>
        <CardTitle>Choose Your Account Type</CardTitle>
        <CardDescription>What type of {getTypeText()} would you like to add?</CardDescription>
      </CardHeader>
      <CardContent>
        <div className='flex flex-col gap-4'>
          {subtypes.map((subtype) => {
            const isSelected = selectedSubtype === subtype.value;

            return (
              <Card
                key={subtype.value}
                onClick={() => onSubtypeSelect(subtype.value as AccountSubtypeEnum)}
                className={cn(
                  'flex cursor-pointer border-2 px-4 py-4 shadow-none',
                  isSelected ? 'border-secondary bg-secondary/10' : 'bg-muted border-none',
                )}
              >
                <div className='flex items-center justify-between w-full'>
                  <div className='flex items-center gap-4'>
                    <div
                      className={cn(
                        'flex size-10 items-center justify-center rounded-lg',
                        isSelected ? 'bg-secondary' : 'bg-secondary/5',
                      )}
                    >
                      <Icon className={cn('size-5', isSelected ? 'text-white' : 'text-muted-foreground')} />
                    </div>
                    <span className={cn('font-semibold text-primary')}>{subtype.label}</span>
                  </div>
                  <div className={cn('p-2 border rounded-lg', isSelected && 'bg-secondary')}>
                    <ChevronRight className={cn('size-5', isSelected ? 'text-white' : 'text-primary')} />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </CardContent>

      <CardFooter>
        <div className='flex items-center justify-between gap-2 w-full'>
          <Button className='w-fit shadow-none' variant='outline' size='lg' onClick={onBack}>
            Back
          </Button>
          <Button
            className='w-fit shadow-none'
            variant='secondary'
            size='lg'
            onClick={onContinue}
            disabled={!selectedSubtype}
          >
            Continue
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default SubTypeSelection;
