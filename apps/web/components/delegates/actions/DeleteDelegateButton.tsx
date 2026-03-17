import { useAuth } from '@/contexts/AuthContext';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { Button } from '@repo/ui/components/button';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import React from 'react';

interface DeleteDelegateButtonProps {
  onDeleteDelegate: () => void;
  isEditable: boolean;
}

const DeleteDelegateButton = ({ onDeleteDelegate, isEditable }: DeleteDelegateButtonProps) => {
  const text = isEditable ? 'Cancel Invitation' : 'Revoke Access';

  const user = useAuth();

  const canDelete = canUserPerformAction({
    acceptedPermissionLevels: [],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });
  if (!canDelete) return null;
  return (
    <Button variant='destructiveOutline' size={'lg'} onClick={onDeleteDelegate}>
      {text}
    </Button>
  );
};

export default DeleteDelegateButton;
