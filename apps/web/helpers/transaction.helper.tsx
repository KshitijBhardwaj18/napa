import { cn } from '@repo/ui/lib/utils';
import { formatAmount } from '@/utils';

export const getAmountColor = (amount: number) => {
  if (amount < 0) {
    return 'text-green-600';
  }
  return 'text-destructive';
};

export const renderAmount = ({
  amount,
  className,
  showAmount = true,
}: {
  amount: number;
  className?: string;
  showAmount?: boolean;
}) => {
  return (
    <p className={cn(getAmountColor(amount), 'font-semibold', className)}>
      <span className='inline-block'>
        {amount < 0 && showAmount && '+'}
        {formatAmount(-amount, 'USD', showAmount)}
      </span>
    </p>
  );
};
