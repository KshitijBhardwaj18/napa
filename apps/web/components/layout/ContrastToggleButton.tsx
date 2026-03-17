'use client';

import { Button } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/utils';
import { useHighContrast } from '@/contexts/HighContrast';
import { Contrast } from 'lucide-react';

const ContrastToggleButton = () => {
  const { highContrast, toggleHighContrast } = useHighContrast();

  return (
    <Button
      variant='tertiary'
      size='lg'
      className={cn('border-2 font-bold tracking-tight gap-2', highContrast && 'bg-secondary/20 border-secondary')}
      onClick={toggleHighContrast}
      aria-pressed={highContrast}
      aria-label={highContrast ? 'Disable high contrast mode' : 'Enable high contrast mode'}
    >
      <Contrast className='h-5 w-5' />
      Contrast
    </Button>
  );
};

export default ContrastToggleButton;
