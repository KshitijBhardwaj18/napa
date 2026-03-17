import { useAuth } from '@/contexts/AuthContext';
import { Button, ButtonProps } from '@repo/ui/components/button';
import { RefreshCcw } from 'lucide-react';
import React from 'react';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { cn } from '@repo/ui/lib/utils';

interface SyncTransactionsButtonProps extends ButtonProps {
  onClick: () => void;
  isLoading?: boolean;
}

const SyncTransactionsButton = ({ onClick, isLoading, ...props }: SyncTransactionsButtonProps) => {
  const user = useAuth();
  const canSyncTransactions = canUserPerformAction({
    acceptedPermissionLevels: [DelegatePermissionLevelEnum.EDIT_ACCESS],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });
  if (!canSyncTransactions) return null;
  return (
    <Button size='lg' variant={'secondaryOutline'} onClick={onClick} disabled={isLoading} {...props}>
      <RefreshCcw className={cn('size-5', isLoading && 'animate-spin')} />
      Sync Transactions
    </Button>
  );
};

export default SyncTransactionsButton;
