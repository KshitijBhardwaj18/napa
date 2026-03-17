'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog';
import { Button } from '@repo/ui/components/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@repo/ui/components/input-otp';
import LoadingButton from './LoadingButton';
import { cn } from '@repo/ui/lib/utils';
import AlertMessage from './AlertMessage';

interface OTPVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (otp: string) => void;
  onResend?: () => void;
  title: string;
  description: string;
  primaryButtonText?: string;
  icon?: React.ReactNode;
  isLoading?: boolean;
  isResending?: boolean;
  error?: string | null;
  showResendButton?: boolean;
  resendTimerSeconds?: number;
  autoResetTimer?: boolean;
}

export const OTPVerificationModal: React.FC<OTPVerificationModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  onResend,
  title,
  description,
  primaryButtonText = 'Verify OTP',
  icon,
  isLoading = false,
  isResending = false,
  error,
  showResendButton = true,
  resendTimerSeconds = 30,
  autoResetTimer = true,
}) => {
  const [otp, setOtp] = useState('');
  const [timeLeft, setTimeLeft] = useState(resendTimerSeconds);

  useEffect(() => {
    if (!isOpen) {
      setOtp('');
      setTimeLeft(resendTimerSeconds);
      return;
    }

    if (autoResetTimer) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isOpen, autoResetTimer, resendTimerSeconds]);

  const handleSubmit = () => {
    if (otp.length === 6) {
      onSubmit(otp);
    }
  };

  const handleResend = () => {
    if (onResend) {
      onResend();
      setTimeLeft(resendTimerSeconds);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && otp.length === 6 && !isLoading) {
      handleSubmit();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className='max-w-lg space-y-2'
        onKeyDown={handleKeyDown}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className='space-y-2'>
          {icon && <div className='mx-auto'>{icon}</div>}
          <DialogTitle className='text-center'>{title}</DialogTitle>
          <DialogDescription className='text-center text-foreground'>{description}</DialogDescription>
        </DialogHeader>

        <div className='flex flex-col items-center gap-4'>
          <InputOTP maxLength={6} value={otp} onChange={setOtp} autoFocus>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>

          {showResendButton && (
            <div className='text-center'>
              {timeLeft > 0 ? (
                <p className='text-sm text-muted-foreground'>Resend available in {timeLeft} seconds</p>
              ) : (
                <Button
                  variant='link'
                  onClick={handleResend}
                  disabled={isResending}
                  className='text-sm text-primary font-semibold'
                >
                  {isResending ? 'Resending...' : 'Resend OTP'}
                </Button>
              )}
            </div>
          )}
          {error && <AlertMessage message={error} variant='destructive' />}
        </div>

        <DialogFooter className='flex-col! gap-2'>
          <LoadingButton onClick={handleSubmit} isLoading={isLoading} disabled={otp.length !== 6} className='w-full'>
            {primaryButtonText}
          </LoadingButton>
          <Button variant='outline' onClick={onClose} disabled={isLoading} className='w-full'>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
