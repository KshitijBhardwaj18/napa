'use client';

import React from 'react';
import { BrickWallShield } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog';
import { Button } from '@repo/ui/components/button';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';
import { useSendActivationOTP } from '@/queries/settings';
import LoadingButton from '../../general/LoadingButton';

interface Activate2FAModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  method: AuthenticationMethodEnum | null;
}

export const Activate2FAModal: React.FC<Activate2FAModalProps> = ({ isOpen, onClose, onConfirm, method }) => {
  const { mutate: sendOTP, isPending } = useSendActivationOTP();

  const handleActivate = () => {
    if (!method) return;

    sendOTP(method, {
      onSuccess: () => {
        onConfirm();
      },
    });
  };

  const isEmail = method === AuthenticationMethodEnum.EMAIL;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-lg space-y-2' onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className='space-y-2'>
          <div className='mx-auto flex size-12 items-center justify-center rounded-full bg-secondary/10'>
            <BrickWallShield className='size-6 text-secondary' />
          </div>
          <DialogTitle className='text-center'>
            {isEmail ? 'Activate Two-Factor Authentication (Email)' : 'Verify Your Phone Number'}
          </DialogTitle>
          <DialogDescription className='text-center text-foreground'>
            {isEmail
              ? 'Strengthen your account security by enabling Email-based 2FA. A verification code will be sent to your registered email each time you sign in.'
              : 'To activate or update your two-factor authentication (2FA), we need to confirm your phone number. We will send an OTP to your phone.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className='flex-col! gap-2 '>
          <LoadingButton onClick={handleActivate} isLoading={isPending} className='w-full'>
            {isEmail ? 'Activate Now' : 'Verify Phone Number'}
          </LoadingButton>
          <Button variant='outline' onClick={onClose} disabled={isPending} className='w-full'>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
