import { AccountHealthStatusEnum } from '@repo/shared-types/enums';
import { cn } from '@repo/ui/lib/utils';
import { AlertCircle, AlertTriangle, Heart } from 'lucide-react';

export const HealthStatusIcon = ({ status, className }: { status: AccountHealthStatusEnum; className?: string }) => {
  return {
    [AccountHealthStatusEnum.HEALTHY]: <Heart className={cn('size-6 text-green-600', className)} />,
    [AccountHealthStatusEnum.NEEDS_ATTENTION]: <AlertCircle className={cn('size-6 text-yellow-600', className)} />,
    [AccountHealthStatusEnum.UNHEALTHY]: <AlertTriangle className={cn('size-6 text-red-600', className)} />,
  }[status];
};
