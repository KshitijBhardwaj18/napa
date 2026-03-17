import { enumToText } from '@/utils/string.utils';
import {
  AccountHealthStatusEnum,
  DelegatePermissionLevelEnum,
  DelegateStatusEnum,
  RiskLevelEnum,
} from '@repo/shared-types/enums';
import { Badge } from '@repo/ui/components/badge';
import { cn } from '@repo/ui/lib/utils';
import { ChevronDown } from 'lucide-react';
import React from 'react';

type Statuses = DelegatePermissionLevelEnum | DelegateStatusEnum | AccountHealthStatusEnum | RiskLevelEnum;

interface EnumBadgeProps {
  value: Statuses | string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  showChevron?: boolean;
  className?: string;
  allCaps?: boolean;
}

export const EnumBadge = ({
  value,
  icon,
  iconPosition = 'left',
  showChevron = false,
  className,
  allCaps = true,
}: EnumBadgeProps) => {
  const statusClasses: Record<Statuses, string> = {
    ACTIVE: 'bg-green-500/20 dark:text-green-400 text-green-800 hover:bg-green-500/20',
    PENDING: 'bg-yellow-500/20 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-500/20',
    REVOKED: 'bg-red-500/20 dark:text-red-400 text-red-800 hover:bg-red-500/20',
    FULL_VIEW: 'bg-green-500/20 dark:text-green-400 text-green-800 hover:bg-green-500/20',
    LIMITED_VIEW: 'bg-purple-500/20 dark:text-purple-400 text-purple-800 hover:bg-purple-500/20',
    EDIT_ACCESS: 'bg-yellow-500/20 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-500/20',
    HEALTHY: 'bg-green-500/20 dark:text-green-400 text-green-800 hover:bg-green-500/20',
    UNHEALTHY: 'bg-red-500/20 dark:text-red-400 text-red-800 hover:bg-red-500/20',
    NEEDS_ATTENTION: 'bg-yellow-500/20 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-500/20',
    LOW: 'bg-blue-500/20 dark:text-blue-400 text-blue-800 hover:bg-blue-500/20',
    MEDIUM: 'bg-yellow-500/20 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-500/20',
    HIGH: 'bg-red-500/20 dark:text-red-400 text-red-800 hover:bg-red-500/20',
    CRITICAL: 'bg-destructive-500/20 dark:text-destructive-400 text-destructive-800 hover:bg-destructive-500/20',
    NONE: 'bg-green-500/20 dark:text-green-400 text-green-800 hover:bg-green-500/20',
  };

  const fallbackStatusClasses = 'bg-blue-500/20 dark:text-blue-400 text-blue-800 hover:bg-blue-500/20';
  return (
    <Badge
      className={cn(
        statusClasses[value as Statuses] || fallbackStatusClasses,
        'flex min-w-20 items-center gap-1.5 rounded-md px-4 py-1 text-xs font-semibold',
        className,
      )}
    >
      {icon && iconPosition === 'left' && icon}
      {enumToText(value, allCaps)}
      {icon && iconPosition === 'right' && icon}
      {showChevron && <ChevronDown />}
    </Badge>
  );
};
