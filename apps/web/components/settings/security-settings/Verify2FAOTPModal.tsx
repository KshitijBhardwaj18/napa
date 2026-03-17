'use client';

import React from 'react';
import { Shield } from 'lucide-react';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';
import { useVerifyAndActivate2FA, useSendActivationOTP } from '@/queries/settings';
import { useSession } from 'next-auth/react';
import { hideEmail, hidePhone } from '@/utils/string.utils';
import { OTPVerificationModal } from '../../general/OTPVerificationModal';

interface Verify2FAOTPModalProps {
  isOpen: boolean;
  onClose: () => void;
  method: AuthenticationMethodEnum | null;
  onSuccess: () => void;
}

export const Verify2FAOTPModal: React.FC<Verify2FAOTPModalProps> = ({ isOpen, onClose, method, onSuccess }) => {
  const { data: session } = useSession();
  const { mutate: verifyOTP, isPending, error } = useVerifyAndActivate2FA();
  const { mutate: resendOTP, isPending: isResending } = useSendActivationOTP();

  const handleVerify = (otp: string) => {
    if (!method) return;

    verifyOTP(
      { otp, method: method as AuthenticationMethodEnum },
      {
        onSuccess: () => {
          onSuccess();
        },
      },
    );
  };

  const handleResend = () => {
    if (!method) return;

    resendOTP(method as AuthenticationMethodEnum, {
      onSuccess: () => {},
    });
  };

  const methodText = method === AuthenticationMethodEnum.EMAIL ? 'email' : 'phone number';
  const maskedDestination =
    method === AuthenticationMethodEnum.EMAIL
      ? hideEmail(session?.user?.email || '')
      : hidePhone(session?.user?.phoneNumber || '');

  return (
    <OTPVerificationModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleVerify}
      onResend={handleResend}
      title='Enter Your OTP'
      description={`A 6-digit code has been sent to ${maskedDestination}. To verify your ${methodText}.`}
      primaryButtonText={`Verify ${method === AuthenticationMethodEnum.EMAIL ? 'Email' : 'Phone Number'}`}
      icon={
        <div className='flex size-12 items-center justify-center rounded-full bg-secondary/10'>
          <Shield className='size-6 text-secondary' />
        </div>
      }
      isLoading={isPending}
      isResending={isResending}
      error={error?.message}
      showResendButton={true}
    />
  );
};
