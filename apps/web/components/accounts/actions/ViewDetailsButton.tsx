import { useAuth } from '@/contexts/AuthContext';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { Button } from '@repo/ui/components/button';
import { Eye } from 'lucide-react';
import React from 'react';

interface ViewDetailsButtonProps {
  onViewDetails: () => void;
}

const ViewDetailsButton = ({ onViewDetails }: ViewDetailsButtonProps) => {
  const user = useAuth();
  const canViewDetails = canUserPerformAction({
    acceptedPermissionLevels: [DelegatePermissionLevelEnum.FULL_VIEW, DelegatePermissionLevelEnum.EDIT_ACCESS],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });
  if (!canViewDetails) return null;
  return (
    <Button size='lg' className='flex-1' onClick={onViewDetails}>
      <Eye className='size-4 mr-2' />
      View Details
    </Button>
  );
};

export default ViewDetailsButton;
