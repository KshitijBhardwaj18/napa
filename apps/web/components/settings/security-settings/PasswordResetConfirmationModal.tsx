'use client';

import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import { Button } from '@repo/ui/components/button';
import { Lock } from 'lucide-react';
import LoadingButton from '@/components/general/LoadingButton';
import AlertMessage from '@/components/general/AlertMessage';

interface PasswordResetConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  error?: string;
}

export const PasswordResetConfirmationModal: React.FC<PasswordResetConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
  error,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-xl space-y-2' onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className='flex flex-col items-center justify-center gap-4'>
          <div className='flex items-center justify-center p-4 rounded-full bg-secondary/10'>
            <Lock className='size-8 text-secondary' />
          </div>
          <DialogTitle className='text-center'>Password Reset Confirmation</DialogTitle>
          <DialogDescription className='text-center'>Are you sure you want to reset your password?</DialogDescription>
        </DialogHeader>

        <div className='space-y-2 rounded-lg bg-secondary/10 p-4 text-sm text-foreground font-semibold'>
          <p>Step 1: We'll send a One-Time Password (OTP) to your account's email address.</p>
          <p>Step 2: Enter the One-Time Password (OTP) you received to verify your identity.</p>
          <p>Step 3: Create a new password for your account.</p>
          <p>Step 4: Use your new password to log in to your account.</p>
        </div>

        {error && <AlertMessage message={error} variant='destructive' />}

        <div className='flex flex-col gap-2'>
          <LoadingButton onClick={onConfirm} className='w-full' isLoading={isLoading}>
            Reset Password
          </LoadingButton>
          <Button variant='outline' onClick={onClose} className='w-full' disabled={isLoading}>
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
