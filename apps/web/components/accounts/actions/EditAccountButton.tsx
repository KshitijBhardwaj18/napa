import { useAuth } from '@/contexts/AuthContext';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { Button, ButtonProps } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/utils';
import { Edit } from 'lucide-react';
import React from 'react';

interface EditAccountButtonProps {
  onEdit: () => void;
  text?: string;
  className?: string;
  variant?: ButtonProps['variant'];
}

const EditAccountButton = ({ onEdit, text, className, variant = 'secondaryOutline' }: EditAccountButtonProps) => {
  const user = useAuth();
  const canEdit = canUserPerformAction({
    acceptedPermissionLevels: [DelegatePermissionLevelEnum.EDIT_ACCESS],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });
  if (!canEdit) return null;
  const size = text ? 'lg' : 'icon';
  const localClassName = text ? '' : 'size-10';
  return (
    <Button variant={variant} size={size} className={cn('flex-1', localClassName, className)} onClick={onEdit}>
      {text && text}
      <Edit className='size-4' />
    </Button>
  );
};

export default EditAccountButton;
