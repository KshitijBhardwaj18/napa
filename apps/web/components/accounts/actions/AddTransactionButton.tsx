import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@repo/ui/components/button';
import { PlusCircle } from 'lucide-react';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import AddTransactionDialog from '../transactions/AddTransactionDialog';

interface AddTransactionButtonProps {
  onSuccess?: () => void;
}

const AddTransactionButton = ({ onSuccess }: AddTransactionButtonProps) => {
  const [open, setOpen] = useState(false);
  const user = useAuth();

  const canAddTransaction = canUserPerformAction({
    acceptedPermissionLevels: [DelegatePermissionLevelEnum.EDIT_ACCESS],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });

  const handleClose = () => {
    setOpen(false);
  };

  if (!canAddTransaction) return null;

  return (
    <>
      <Button size='lg' onClick={() => setOpen(true)}>
        <PlusCircle className='size-5' />
        Add Transaction
      </Button>
      <AddTransactionDialog open={open} handleClose={handleClose} onSuccess={onSuccess} />
    </>
  );
};

export default AddTransactionButton;
