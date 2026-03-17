'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { hideEmail } from '@/utils/string.utils';
import { OTPVerificationModal } from '../../general/OTPVerificationModal';

interface PasswordResetOTPModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (otp: string) => void;
  onResendOTP: () => void;
  isLoading?: boolean;
  error?: string;
}

export const PasswordResetOTPModal: React.FC<PasswordResetOTPModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  onResendOTP,
  isLoading = false,
  error,
}) => {
  const { data: session } = useSession();
  const email = hideEmail(session?.user?.email || '');

  return (
    <OTPVerificationModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={onSubmit}
      onResend={onResendOTP}
      title='Enter Your OTP'
      description={`We've sent a 6-digit code to ${email}. Please enter it below.`}
      primaryButtonText='Verify OTP'
      isLoading={isLoading}
      error={error}
      showResendButton={true}
    />
  );
};
