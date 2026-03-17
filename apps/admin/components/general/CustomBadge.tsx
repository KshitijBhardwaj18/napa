'use client';

import React from 'react';
import { Badge } from '@repo/ui/components/badge';
import { cn } from '@repo/ui/lib/utils';
import { ChevronDown } from 'lucide-react';
import {
  AccountHealthStatusEnum,
  AuditLogCategoryEnum,
  DelegatePermissionLevelEnum,
  DelegateStatusEnum,
} from '@repo/shared-types/enums';
import { enumToText } from '@/utils/string.utils';

type Statuses = DelegatePermissionLevelEnum | DelegateStatusEnum | AccountHealthStatusEnum | AuditLogCategoryEnum;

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
  const statusClasses: Record<string, string> = {
    // Delegate Status
    ACTIVE: 'bg-green-500/20 dark:text-green-400 text-green-800 hover:bg-green-500/20',
    PENDING: 'bg-yellow-500/20 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-500/20',
    REVOKED: 'bg-red-500/20 dark:text-red-400 text-red-800 hover:bg-red-500/20',
    // Delegate Permission Level
    FULL_VIEW: 'bg-green-500/20 dark:text-green-400 text-green-800 hover:bg-green-500/20',
    LIMITED_VIEW: 'bg-purple-500/20 dark:text-purple-400 text-purple-800 hover:bg-purple-500/20',
    EDIT_ACCESS: 'bg-yellow-500/20 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-500/20',
    // Account Health
    HEALTHY: 'bg-green-500/20 dark:text-green-400 text-green-800 hover:bg-green-500/20',
    UNHEALTHY: 'bg-red-500/20 dark:text-red-400 text-red-800 hover:bg-red-500/20',
    NEEDS_ATTENTION: 'bg-yellow-500/20 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-500/20',
    // Generic Status
    ENABLED: 'bg-green-500/20 dark:text-green-400 text-green-800 hover:bg-green-500/20',
    DISABLED: 'bg-red-500/20 dark:text-red-400 text-red-800 hover:bg-red-500/20',
    ACCEPTED: 'bg-green-500/20 dark:text-green-400 text-green-800 hover:bg-green-500/20',
    NOT_ACCEPTED: 'bg-red-500/20 dark:text-red-400 text-red-800 hover:bg-red-500/20',
    PENDING_DELETION: 'bg-orange-500/20 dark:text-orange-400 text-orange-800 hover:bg-orange-500/20',
    // Document Type
    PRIVACY_POLICY: 'bg-cyan-500/20 text-cyan-800 hover:bg-cyan-500/20',
    TERMS_AND_CONDITIONS: 'bg-violet-500/20 text-violet-800 hover:bg-violet-500/20',
    // Audit Log Category
    AUTH: 'bg-blue-500/20 dark:text-blue-400 text-blue-800 hover:bg-blue-500/20',
    FINANCIAL_ACCOUNT: 'bg-green-500/20 dark:text-green-400 text-green-800 hover:bg-green-500/20',
    ALERT: 'bg-red-500/20 dark:text-red-400 text-red-800 hover:bg-red-500/20',
    DELEGATE_ACCESS: 'bg-purple-500/20 dark:text-purple-400 text-purple-800 hover:bg-purple-500/20',
    ACCOUNT: 'bg-yellow-500/20 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-500/20',
    LEGAL: 'bg-orange-500/20 dark:text-orange-400 text-orange-800 hover:bg-orange-500/20',
  };

  const fallbackStatusClasses = 'bg-blue-500/20 dark:text-blue-400 text-blue-800 hover:bg-blue-500/20';

  return (
    <Badge
      className={cn(
        statusClasses[value] || fallbackStatusClasses,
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
