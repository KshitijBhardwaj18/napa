import AlertMessage from '@/components/general/AlertMessage';
import { CustomAlertDialog } from '@/components/general/CustomAlertDialog';
import LoadingButton from '@/components/general/LoadingButton';
import { useAuth } from '@/contexts/AuthContext';
import { canUserPerformAction } from '@/helpers/validation.helpers';
import { useReopenResolvedAlert, useResolveAlert } from '@/queries';
import { AlertTypeEnum, DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { AlertType } from '@repo/shared-types/types';
import { Button } from '@repo/ui/components/button';
import { Dialog, DialogHeader, DialogContent, DialogTitle, DialogDescription } from '@repo/ui/components/dialog';
import { Textarea } from '@repo/ui/components/textarea';
import { CheckCircle, RotateCcw } from 'lucide-react';
import React, { useState } from 'react';

interface HandleResolutionProps {
  alert: AlertType;
}

const HandleResolution = ({ alert }: HandleResolutionProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showReopenConfirmationDialog, setShowReopenConfirmationDialog] = useState(false);
  const { mutate: resolveAlert, isPending: isResolvingAlert, error: resolveAlertError } = useResolveAlert();
  const {
    mutate: reopenResolvedAlert,
    isPending: isReopeningResolvedAlert,
    error: reopenResolvedAlertError,
  } = useReopenResolvedAlert();
  const [notes, setNotes] = useState('');

  const handleClose = () => {
    setIsOpen(false);
    setNotes('');
    setShowReopenConfirmationDialog(false);
  };

  const handleResolveAlert = () => {
    resolveAlert(
      { alertId: alert.id, notes: notes, alertType: alert.alertType as AlertTypeEnum },
      {
        onSuccess: () => {
          handleClose();
        },
      },
    );
  };

  const handleReopenResolvedAlert = () => {
    reopenResolvedAlert(alert.id, {
      onSuccess: () => {
        handleClose();
      },
    });
  };

  const isLoading = isResolvingAlert || isReopeningResolvedAlert;

  const buttonText = alert.isResolved ? 'Reopen Alert' : 'Mark as Resolved';
  const buttonIcon = alert.isResolved ? <RotateCcw className='size-4' /> : <CheckCircle className='size-4' />;

  const handleClick = () => {
    if (alert.isResolved) {
      setShowReopenConfirmationDialog(true);
    } else {
      setIsOpen(true);
    }
  };

  const errorMessage = resolveAlertError?.message || reopenResolvedAlertError?.message;

  const user = useAuth();

  const canHandleResolution = canUserPerformAction({
    acceptedPermissionLevels: [DelegatePermissionLevelEnum.EDIT_ACCESS],
    currentPermissionLevel: user?.delegate?.permissionLevel,
    currentRole: user?.role,
  });

  if (!canHandleResolution) return null;

  return (
    <>
      <LoadingButton
        isLoading={isLoading}
        variant={alert.isResolved ? 'secondaryOutline' : 'secondary'}
        onClick={handleClick}
      >
        {buttonIcon}
        {buttonText}
      </LoadingButton>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className='max-w-2xl'>
          <DialogHeader>
            <DialogTitle>Mark Alert as Resolved</DialogTitle>
            <DialogDescription>
              You're about to resolve: <span className='font-medium text-foreground'>{alert.title}</span>
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            <div className='space-y-1'>
              <p className='text-primary font-medium text-lg'>How did you resolve this alert?</p>
              <p>Your note helps track resolved alerts and provides a reference for future issues.</p>
            </div>
            <Textarea
              placeholder='Enter your resolution notes here...'
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className='resize-none min-h-[100px]'
            />
          </div>
          {errorMessage && <AlertMessage message={errorMessage} variant='destructive' />}
          <div className='flex flex-col gap-2 mt-4'>
            <LoadingButton isLoading={isLoading} disabled={!notes.trim() || isLoading} onClick={handleResolveAlert}>
              Submit & Resolve
            </LoadingButton>
            <Button variant='outline' onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <CustomAlertDialog
        isOpen={showReopenConfirmationDialog}
        onClose={() => setShowReopenConfirmationDialog(false)}
        onConfirm={handleReopenResolvedAlert}
        isLoading={isLoading}
        title='Reopen Alert'
        description='You are about to reopen this alert. This will remove the resolution notes and mark the alert as unresolved.'
        cancelText='Cancel'
        confirmText='Reopen Alert'
        confirmButtonClassName='bg-primary hover:bg-primary/80 text-white'
        icon={<RotateCcw className='size-8 text-primary' />}
        iconBackgroundClassName='bg-primary/10'
        error={reopenResolvedAlertError?.message}
      />
    </>
  );
};

export default HandleResolution;
