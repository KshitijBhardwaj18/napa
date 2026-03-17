import CustomTooltip from '@/components/CustomTooltip';
import { useAuth } from '@/contexts/AuthContext';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { Button } from '@repo/ui/components/button';
import { PlusSquare } from 'lucide-react';
import React from 'react';

interface AddNewDelegateButtonProps {
  isMaxDelegatesReached: boolean;
  setIsOpen: (open: boolean) => void;
  maxDelegates: number;
}

const AddNewDelegateButton = ({ isMaxDelegatesReached, setIsOpen, maxDelegates }: AddNewDelegateButtonProps) => {
  const user = useAuth();

  const canAddDelegate = canUserPerformAction({
    acceptedPermissionLevels: [],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });
  if (!canAddDelegate) return null;

  return isMaxDelegatesReached ? (
    <CustomTooltip content={`You have reached the maximum limit of ${maxDelegates} delegates`}>
      <span className='inline-block'>
        <Button
          disabled={isMaxDelegatesReached}
          size='lg'
          onClick={() => setIsOpen(true)}
          className={isMaxDelegatesReached ? 'pointer-events-none' : ''}
        >
          <PlusSquare className='size-5' />
          Add New Delegate
        </Button>
      </span>
    </CustomTooltip>
  ) : (
    <Button
      disabled={isMaxDelegatesReached}
      size='lg'
      onClick={() => setIsOpen(true)}
      className={isMaxDelegatesReached ? 'pointer-events-none' : ''}
    >
      <PlusSquare className='size-5' />
      Add New Delegate
    </Button>
  );
};

export default AddNewDelegateButton;
