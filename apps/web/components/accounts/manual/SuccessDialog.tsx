import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog';
import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { accountsKeys } from '@/queries/accounts/accounts';
import { useQueryClient } from '@tanstack/react-query';
import { useRedirect } from '@/hooks/useRedirect';

interface SuccessDialogProps {
  isEdit?: boolean;
  isOpen: boolean;
  onClose: () => void;
}

const SuccessDialog = ({ isEdit, isOpen, onClose }: SuccessDialogProps) => {
  const { redirectToAccounts } = useRedirect();
  const queryClient = useQueryClient();

  const handleAddAnotherAccount = () => {
    onClose();
    window.location.reload();
  };

  const handleGoToAccounts = async () => {
    await queryClient.refetchQueries({ queryKey: accountsKeys.all, exact: false });
    redirectToAccounts();
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        showCloseButton={false}
        className='max-w-xl flex flex-col items-center justify-center'
      >
        <DialogHeader className='flex flex-col items-center justify-center gap-4'>
          <div className='flex items-center justify-center p-4 bg-green-100 rounded-full w-fit'>
            <CheckCircle2 className='size-8 text-green-600' />
          </div>
          <DialogTitle>{isEdit ? 'Account Updated Successfully' : 'Account Added Successfully'}</DialogTitle>
        </DialogHeader>
        <DialogDescription>
          {isEdit
            ? 'You can now view the updated account information in your dashboard.'
            : 'You can now view this account in your dashboard.'}
        </DialogDescription>
        <DialogFooter className='w-full'>
          <div className='flex items-center flex-col justify-center gap-3 mt-4 w-full'>
            <Button onClick={handleGoToAccounts} className='w-full'>
              View my Accounts
            </Button>
            {!isEdit && (
              <Button onClick={handleAddAnotherAccount} className='w-full' variant='outline'>
                Add Another Account
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SuccessDialog;
