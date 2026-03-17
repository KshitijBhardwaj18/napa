import React from 'react';
import { cn } from '@repo/ui/lib/utils';

interface EmptyMessageProps {
  message: string;
  description?: string;
  cta?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

const EmptyMessage = ({ message = 'No Data Found', description, icon, cta, className }: EmptyMessageProps) => {
  return (
    <div className={cn('flex h-[200px] flex-col items-center justify-center gap-2 text-center', className)}>
      {icon && icon}
      <p className='text-muted-foreground text-lg font-semibold'>{message}</p>
      <p className={`text-muted-foreground text-sm ${cta ? 'mb-2' : ''}`}>{description}</p>
      {cta && cta}
    </div>
  );
};

export default EmptyMessage;
