import { useAuth } from '@/contexts/AuthContext';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { Button, ButtonProps } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/utils';
import { Trash2 } from 'lucide-react';
import React from 'react';

interface DeleteAccountButtonProps {
  onDelete: () => void;
  text?: string;
  className?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
}

const DeleteAccountButton = ({
  onDelete,
  text,
  className,
  variant = 'destructiveOutline',
}: DeleteAccountButtonProps) => {
  const user = useAuth();
  const canDelete = canUserPerformAction({
    acceptedPermissionLevels: [],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });
  if (!canDelete) return null;
  const size = text ? 'lg' : 'icon';
  const localClassName = text ? '' : 'size-10';
  return (
    <Button variant={variant} size={size} className={cn(localClassName, className)} onClick={onDelete}>
      {text && text}
      <Trash2 className='size-4' />
    </Button>
  );
};

export default DeleteAccountButton;
