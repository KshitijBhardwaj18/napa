import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@repo/ui/components/button';
import { PlusSquare } from 'lucide-react';
import React from 'react';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';

interface NewAccountButtonProps {
  onClick: () => void;
  text?: string;
}

const NewAccountButton = ({ onClick, text = 'Add New Account' }: NewAccountButtonProps) => {
  const user = useAuth();

  const canAddAccount = canUserPerformAction({
    acceptedPermissionLevels: [],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });
  if (!canAddAccount) return null;
  return (
    <Button size='lg' onClick={onClick}>
      <PlusSquare className='size-5' />
      {text}
    </Button>
  );
};

export default NewAccountButton;
