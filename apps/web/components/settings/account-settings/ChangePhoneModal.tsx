'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';
import { Label } from '@repo/ui/components/label';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@repo/ui/components/input-otp';
import { useVerifyPasswordForPhoneChange, useValidatePhoneForChange, useVerifyPhoneChange } from '@/queries/settings';
import { Eye, EyeOff, Smartphone } from 'lucide-react';
import Link from 'next/link';
import LoadingButton from '@/components/general/LoadingButton';
import AlertMessage from '../../general/AlertMessage';
import { PhoneInput } from '@repo/ui/components/phone-input';
import { isValidPhoneNumber } from 'react-phone-number-input';

interface ChangePhoneModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChangePhoneModal: React.FC<ChangePhoneModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [password, setPassword] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    mutate: verifyPassword,
    isPending: isVerifyingPassword,
    error: verifyPasswordError,
    reset: resetVerifyPassword,
  } = useVerifyPasswordForPhoneChange();
  const {
    mutate: validatePhone,
    isPending: isValidatingPhone,
    error: validatePhoneError,
    reset: resetValidatePhone,
  } = useValidatePhoneForChange();
  const {
    mutate: verifyChange,
    isPending: isVerifying,
    error: verifyChangeError,
    reset: resetVerifyChange,
  } = useVerifyPhoneChange();

  const handleClose = () => {
    onClose();
    setStep(1);
    setPassword('');
    setNewPhone('');
    setOtp('');
  };

  const handleStep1Next = () => {
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    verifyPassword(password, {
      onSuccess: () => {
        setStep(3);
      },
    });
  };

  const handleStep3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhone) return;

    validatePhone(newPhone, {
      onSuccess: () => {
        setStep(4);
      },
    });
  };

  const handleStep4Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;

    verifyChange(
      { otp, newPhoneNumber: newPhone },
      {
        onSuccess: () => {
          handleClose();
        },
      },
    );
  };

  const error = verifyPasswordError?.message || validatePhoneError?.message || verifyChangeError?.message;
  const isValidNewPhone = isValidPhoneNumber(newPhone);

  useEffect(() => {
    resetVerifyPassword();
    resetValidatePhone();
    resetVerifyChange();
  }, [password, newPhone, otp]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className='max-w-xl' onInteractOutside={(e) => e.preventDefault()}>
        {step === 1 && (
          <div className='space-y-6'>
            <div className='flex flex-col items-center space-y-4'>
              <div className='flex h-16 w-16 items-center justify-center rounded-full bg-secondary/10'>
                <Smartphone className='h-8 w-8 text-secondary' />
              </div>
              <DialogHeader className='text-center flex flex-col items-center justify-center'>
                <DialogTitle>Phone Change Confirmation</DialogTitle>
                <DialogDescription>Are you sure you want to change your phone number?</DialogDescription>
              </DialogHeader>
            </div>
            <div className='space-y-6'>
              <div className='space-y-3 rounded-lg bg-secondary/10 p-4 text-sm text-primary font-semibold'>
                <p>Step 1: Enter your password to verify.</p>
                <p>Step 2: Add your new phone number.</p>
                <p>Step 3: Enter the OTP sent to your new phone to enable 2-factor authentication on this phone.</p>
              </div>
              <div className='flex flex-col gap-2'>
                <Button onClick={handleStep1Next} className='w-full'>
                  Change Phone
                </Button>
                <Button variant='outline' onClick={handleClose} className='w-full'>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <>
            <DialogHeader className='text-center'>
              <DialogTitle>Enter Your Password</DialogTitle>
              <DialogDescription>To change your phone number please enter your password.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleStep2Submit} className='space-y-4'>
              <div className='space-y-2 flex flex-col'>
                <Label htmlFor='password'>Password</Label>
                <div className='relative'>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete='current-password'
                    placeholder='Enter your password'
                    className='pr-10'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {!showPassword ? <EyeOff className='h-4 w-4' /> : <Eye className='h-4 w-4' />}
                  </button>
                </div>
                <Link
                  href='/forgot-password'
                  className='text-sm text-foreground font-medium hover:text-foreground/80 transition-colors ml-auto'
                >
                  Forgot Password?
                </Link>
              </div>
              <div className='flex flex-col gap-2'>
                <LoadingButton
                  type='submit'
                  disabled={!password || isVerifyingPassword}
                  isLoading={isVerifyingPassword}
                  className='w-full'
                >
                  {isVerifyingPassword ? 'Verifying...' : 'Continue'}
                </LoadingButton>
              </div>
            </form>
          </>
        )}

        {step === 3 && (
          <>
            <DialogHeader className='text-center'>
              <DialogTitle className='text-xl font-semibold text-primary'>Enter New Phone Number</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleStep3Submit} className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='newPhone' className='text-sm font-medium text-foreground'>
                  New Phone
                </Label>
                <PhoneInput
                  placeholder='+15551234567'
                  defaultCountry='US'
                  value={newPhone}
                  onChange={(value: string) => setNewPhone(value)}
                  required
                />
              </div>
              <div className='flex flex-col gap-2'>
                <LoadingButton
                  type='submit'
                  disabled={!newPhone || isValidatingPhone || !isValidNewPhone}
                  isLoading={isValidatingPhone}
                  className='w-full'
                >
                  {isValidatingPhone ? 'Validating...' : 'Change Phone'}
                </LoadingButton>
              </div>
            </form>
          </>
        )}

        {step === 4 && (
          <>
            <DialogHeader className='text-center'>
              <DialogTitle>Enter Your OTP</DialogTitle>
              <DialogDescription>
                We are sent a 6-digit code to your new phone number. Please enter it below.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleStep4Submit} className='space-y-4'>
              <div className='space-y-3'>
                <div className='flex justify-center'>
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
                </div>
              </div>
              <div className='flex flex-col gap-2'>
                <LoadingButton
                  type='submit'
                  disabled={otp.length !== 6 || isVerifying}
                  isLoading={isVerifying}
                  className='w-full'
                >
                  {isVerifying ? 'Verifying...' : 'Confirm'}
                </LoadingButton>
              </div>
            </form>
          </>
        )}
        {error && <AlertMessage message={error} variant='destructive' />}
      </DialogContent>
    </Dialog>
  );
};
