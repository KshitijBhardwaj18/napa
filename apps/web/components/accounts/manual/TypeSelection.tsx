'use client';

import { AccountTypeEnum } from '@repo/shared-types/enums';
import { Button } from '@repo/ui/components/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@repo/ui/components/card';
import { cn } from '@repo/ui/lib/utils';
import { accountTypeGroups } from '@/constants/mapping';
import { useRedirect } from '@/hooks/useRedirect';

interface TypeSelectionProps {
  selectedType: AccountTypeEnum | undefined;
  onTypeSelect: (type: AccountTypeEnum) => void;
  onContinue: () => void;
}

const TypeSelection = ({ selectedType, onTypeSelect, onContinue }: TypeSelectionProps) => {
  const { goBack } = useRedirect();
  const onBack = () => {
    goBack();
  };
  return (
    <Card className='w-full'>
      <CardHeader>
        <CardTitle>Select Account Type</CardTitle>
        <CardDescription>What type of account would you like to add?</CardDescription>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-3 gap-5'>
          {accountTypeGroups.map((option) => {
            const isSelected = selectedType === option.value;
            const Icon = option.icon;

            if (option.value === AccountTypeEnum.OTHER) return null;
            return (
              <Card
                key={option.value as AccountTypeEnum}
                onClick={() => onTypeSelect(option.value as AccountTypeEnum)}
                className={cn(
                  'flex cursor-pointer flex-col items-center justify-center gap-3 border-2 px-6 h-44 shadow-none',
                  isSelected ? 'border-secondary bg-secondary/10' : 'bg-muted border-none',
                )}
              >
                <div
                  className={cn(
                    'flex size-14 items-center justify-center rounded-lg',
                    isSelected ? 'bg-secondary' : 'bg-secondary/5',
                  )}
                >
                  <Icon className={cn('size-7', isSelected ? 'text-white' : 'text-muted-foreground')} />
                </div>
                <span className={cn('text-center font-semibold text-primary')}>{option.longLabel}</span>
              </Card>
            );
          })}
        </div>
      </CardContent>

      <CardFooter>
        <div className='flex flex-col gap-3 w-full'>
          <Button className='w-full' variant='secondary' size='lg' disabled={!selectedType} onClick={onContinue}>
            Continue
          </Button>
          <Button className='w-full' variant='outline' size='lg' onClick={onBack}>
            Back
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default TypeSelection;
