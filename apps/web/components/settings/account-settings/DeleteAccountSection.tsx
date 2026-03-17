'use client';

import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { useVerifyPasswordForDeletion, useVerifyAccountDeletionOTP, useSecurityStatus } from '@/queries/settings';
import { signOut } from 'next-auth/react';
import { useAuth } from '@/contexts/AuthContext';
import { DoubleCheckDeleteModal } from '@/components/general/DoubleCheckDeleteModal';
import { DeleteAccountPasswordModal } from './DeleteAccountPasswordModal';
import { OTPVerificationModal } from '@/components/general/OTPVerificationModal';
import { hideEmail, hidePhone } from '@/utils/string.utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ValidatePasswordInput } from '@repo/shared-types/types';
import { ValidatePasswordSchema } from '@repo/shared-types/schemas';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';

type DeletionStep = 'NONE' | 'DOUBLE_CHECK' | 'PASSWORD' | 'OTP';

const DeleteAccountSection = () => {
  const [step, setStep] = useState<DeletionStep>('NONE');
  const [token, setToken] = useState<string | null>(null);
  const user = useAuth();
  const { data: securityStatus } = useSecurityStatus();
  const method = securityStatus?.twoFactorMethod;

  const passwordForm = useForm<ValidatePasswordInput>({
    resolver: zodResolver(ValidatePasswordSchema),
    defaultValues: {
      password: '',
    },
    mode: 'onTouched',
  });

  const {
    mutate: verifyPassword,
    isPending: isVerifyingPassword,
    error: passwordError,
    reset: resetPasswordError,
  } = useVerifyPasswordForDeletion();
  const { mutate: verifyOTP, isPending: isVerifyingOTP, error: otpError } = useVerifyAccountDeletionOTP();

  const handleDoubleCheckConfirm = () => {
    setStep('PASSWORD');
  };

  const handlePasswordSubmit = (data: ValidatePasswordInput) => {
    verifyPassword(data, {
      onSuccess: (resp) => {
        setToken(resp.token);
        setStep('OTP');
      },
    });
  };

  const handleOTPSubmit = (otp: string) => {
    verifyOTP(
      { otp, token: token || '' },
      {
        onSuccess: () => {
          signOut({ callbackUrl: '/login?deletionScheduled=1' });
        },
      },
    );
  };

  const closeAll = () => setStep('NONE');

  const maskedDestination =
    method === AuthenticationMethodEnum.EMAIL ? hideEmail(user?.email || '') : hidePhone(user?.phoneNumber || '');

  useResetErrorOnChange(passwordForm, resetPasswordError);

  return (
    <>
      <div className='w-full font-semibold justify-between flex items-center cursor-pointer border rounded-lg h-14 px-4'>
        <div className='flex items-center gap-2'>
          <Trash2 className='size-5 text-destructive' /> Delete account
        </div>
        <Button variant='destructive' size='default' onClick={() => setStep('DOUBLE_CHECK')}>
          Delete
        </Button>
      </div>

      <DoubleCheckDeleteModal
        isOpen={step === 'DOUBLE_CHECK'}
        onClose={closeAll}
        onConfirm={handleDoubleCheckConfirm}
        entityName='Account'
        expectedInput={user?.email ?? 'DELETE'}
        confirmText='Continue'
      />

      <DeleteAccountPasswordModal
        form={passwordForm}
        isOpen={step === 'PASSWORD'}
        onClose={closeAll}
        onSubmit={handlePasswordSubmit}
        isLoading={isVerifyingPassword}
        error={passwordError?.message}
      />

      <OTPVerificationModal
        isOpen={step === 'OTP'}
        onClose={closeAll}
        onSubmit={handleOTPSubmit}
        onResend={() => handlePasswordSubmit(passwordForm.getValues())}
        title='Enter Your OTP'
        description={`We've sent a 6-digit code to ${maskedDestination}. Please enter it below.`}
        primaryButtonText='Delete Account'
        isLoading={isVerifyingOTP}
        isResending={isVerifyingPassword}
        error={otpError?.message}
        showResendButton={true}
      />
    </>
  );
};

export default DeleteAccountSection;
