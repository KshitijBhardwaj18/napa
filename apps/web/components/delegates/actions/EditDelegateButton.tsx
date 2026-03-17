import { Button } from '@repo/ui/components/button';
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { canUserPerformAction } from '@/helpers/validation.helpers';

interface EditDelegateButtonProps {
  isEditable: boolean;
  onEditDelegate: () => void;
}

const EditDelegateButton = ({ isEditable, onEditDelegate }: EditDelegateButtonProps) => {
  const text = isEditable ? 'Edit Delegate Details' : 'Change Access Level';
  const user = useAuth();

  const canEdit = canUserPerformAction({
    acceptedPermissionLevels: [],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });

  if (!canEdit) return null;
  return (
    <Button className='flex-1' size={'lg'} onClick={onEditDelegate}>
      {text}
    </Button>
  );
};

export default EditDelegateButton;
