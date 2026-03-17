'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Login from '@/components/auth/Login';
import OTP from '@/components/auth/OTP';
import { signIn } from 'next-auth/react';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';
import { useSendOtp, useVerifyOtp } from '@/queries/auth';

import { LoginInput, OTPInput } from '@repo/shared-types/types';
import { LoginSchema, OTPSchema } from '@repo/shared-types/schemas';

export const adminEmailLoginSchema = LoginSchema.pick({ email: true });
export type AdminEmailType = Pick<LoginInput, 'email'>;

type LoginStep = 'email' | 'otp';
export default function LoginPage() {
  const [step, setStep] = React.useState<LoginStep>('email');
  const [resendTimer, setResendTimer] = React.useState(30);
  const [email, setEmail] = React.useState<string>('');

  const { mutate: sendOtp, isPending: isSendOtpPending, error: sendOtpError, reset: resetSendOtpError } = useSendOtp();
  const {
    mutate: verifyOtp,
    isPending: isVerifyOtpPending,
    error: verifyOtpError,
    reset: resetVerifyOtpError,
  } = useVerifyOtp();

  const emailForm = useForm<AdminEmailType>({
    resolver: zodResolver(adminEmailLoginSchema),
    defaultValues: {
      email: '',
    },
    mode: 'onTouched',
  });

  const otpForm = useForm<OTPInput>({
    resolver: zodResolver(OTPSchema),
    defaultValues: {
      otp: '',
    },
    mode: 'onChange',
  });

  const otpOnSubmit = (data: OTPInput) => {
    verifyOtp(
      { email, otp: data.otp },
      {
        onSuccess: async (response) => {
          await signIn('credentials', {
            token: response.token,
            callbackUrl: '/',
          });
        },
      },
    );
  };

  const emailOnSubmit = (data: AdminEmailType) => {
    const normalizedEmail = data.email.toLowerCase().trim();
    setEmail(normalizedEmail);
    sendOtp(normalizedEmail, {
      onSuccess: () => {
        setResendTimer(30);
        setStep('otp');
      },
    });
  };

  const onResendOTP = () => {
    if (!email) return;
    sendOtp(email, {
      onSuccess: () => setResendTimer(30),
    });
  };

  React.useEffect(() => {
    if (resendTimer > 0 && step === 'otp') {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer, step]);

  useResetErrorOnChange(emailForm, resetSendOtpError);
  useResetErrorOnChange(otpForm, resetVerifyOtpError);

  return step === 'email' ? (
    <Login form={emailForm} onSubmit={emailOnSubmit} isSubmitting={isSendOtpPending} error={sendOtpError?.message} />
  ) : (
    <OTP
      onResendOTP={onResendOTP}
      form={otpForm}
      email={email}
      onSubmit={otpOnSubmit}
      isSubmitting={isVerifyOtpPending}
      resendTimer={resendTimer}
      error={verifyOtpError?.message}
    />
  );
}
