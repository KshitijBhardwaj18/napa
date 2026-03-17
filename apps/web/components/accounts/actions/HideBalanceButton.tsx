import { useAuth } from '@/contexts/AuthContext';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { Button } from '@repo/ui/components/button';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import React from 'react';
import { useUpdateUserMetadata } from '@/queries/users/metadata';

interface HideBalanceButtonProps {
  showBalance: boolean;
  setShowBalance: (showBalance: boolean) => void;
}

const HideBalanceButton = ({ showBalance, setShowBalance }: HideBalanceButtonProps) => {
  const user = useAuth();
  const { mutate: updateMetadata, isPending } = useUpdateUserMetadata();
  const canShowBalance = canUserPerformAction({
    acceptedPermissionLevels: [DelegatePermissionLevelEnum.FULL_VIEW, DelegatePermissionLevelEnum.EDIT_ACCESS],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });

  const handleShowBalance = () => {
    const newShowBalance = !showBalance;
    updateMetadata(
      { showBalance: newShowBalance },
      {
        onSuccess: () => {
          setShowBalance(newShowBalance);
        },
      },
    );
  };

  if (!canShowBalance) return null;

  return (
    <Button variant={'outline'} size={'lg'} onClick={handleShowBalance}>
      {isPending ? (
        <Loader2 className='size-4 animate-spin' />
      ) : !showBalance ? (
        <Eye className='size-4' />
      ) : (
        <EyeOff className='size-4' />
      )}
      {!showBalance ? 'Show Balance' : 'Hide Balance'}
    </Button>
  );
};

export default HideBalanceButton;
