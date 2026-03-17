import React, { useEffect, useState } from 'react';
import { PasswordResetConfirmationModal } from './PasswordResetConfirmationModal';
import { PasswordResetOTPModal } from './PasswordResetOTPModal';
import { PasswordResetNewPasswordModal } from './PasswordResetNewPasswordModal';
import { useResetPasswordAfterOTP, useSendPasswordResetOTP, useVerifyPasswordResetOTP } from '@/queries';
import { signOut } from 'next-auth/react';
import { RegisterPasswordInput } from '@repo/shared-types/types';

interface ResetPasswordProps {
  setShowResetConfirmModal: (show: boolean) => void;
  showResetConfirmModal: boolean;
}

const ResetPassword = ({ setShowResetConfirmModal, showResetConfirmModal }: ResetPasswordProps) => {
  const [showResetOTPModal, setShowResetOTPModal] = useState(false);
  const [showResetNewPasswordModal, setShowResetNewPasswordModal] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  const {
    mutate: sendResetOTP,
    isPending: isSendingOTP,
    error: sendResetOTPError,
    reset: resetSendResetOTPError,
  } = useSendPasswordResetOTP();
  const {
    mutate: verifyOTP,
    isPending: isVerifyingOTP,
    error: verifyOTPError,
    reset: resetVerifyOTPError,
  } = useVerifyPasswordResetOTP();
  const {
    mutate: resetPassword,
    isPending: isResetting,
    error: resetPasswordError,
    reset: resetResetPasswordError,
  } = useResetPasswordAfterOTP();

  const handleOTPSubmit = (otp: string) => {
    verifyOTP(otp, {
      onSuccess: (data) => {
        setShowResetOTPModal(false);
        setShowResetNewPasswordModal(true);
        setToken(data.token);
      },
    });
  };

  const handleResendOTP = () => {
    sendResetOTP();
  };

  const handleNewPasswordSubmit = (data: RegisterPasswordInput) => {
    if (!token) return;

    resetPassword(
      { password: data.password, confirmPassword: data.confirmPassword, token },
      {
        onSuccess: async () => {
          handleClose();

          // Logout user after password reset via OTP
          setTimeout(async () => {
            await signOut({
              callbackUrl: '/login',
            });
          }, 1500);
        },
      },
    );
  };

  const handleClose = () => {
    setShowResetOTPModal(false);
    setShowResetNewPasswordModal(false);
    setShowResetConfirmModal(false);
  };

  const handleResetConfirm = () => {
    sendResetOTP(undefined, {
      onSuccess: () => {
        setShowResetConfirmModal(false);
        setShowResetOTPModal(true);
      },
    });
  };

  const error = sendResetOTPError || verifyOTPError || resetPasswordError;

  useEffect(() => {
    if (showResetConfirmModal || showResetOTPModal || showResetNewPasswordModal) {
      resetSendResetOTPError();
      resetVerifyOTPError();
      resetResetPasswordError();
    }
  }, [showResetConfirmModal, showResetOTPModal, showResetNewPasswordModal]);
  return (
    <>
      <PasswordResetConfirmationModal
        isOpen={showResetConfirmModal}
        onClose={handleClose}
        onConfirm={handleResetConfirm}
        isLoading={isSendingOTP}
        error={error?.message}
      />

      <PasswordResetOTPModal
        isOpen={showResetOTPModal}
        onClose={() => setShowResetOTPModal(false)}
        onSubmit={handleOTPSubmit}
        onResendOTP={handleResendOTP}
        isLoading={isVerifyingOTP}
        error={verifyOTPError?.message}
      />

      <PasswordResetNewPasswordModal
        isOpen={showResetNewPasswordModal}
        onClose={() => setShowResetNewPasswordModal(false)}
        onSubmit={handleNewPasswordSubmit}
        isLoading={isResetting}
        error={resetPasswordError?.message}
      />
    </>
  );
};

export default ResetPassword;
