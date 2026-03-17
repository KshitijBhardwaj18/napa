'use client';

import * as React from 'react';
import { LoginInput, OTPInput } from '@repo/shared-types/types';
import { LoginSchema, OTPSchema } from '@repo/shared-types/schemas';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Login from '@/components/auth/Login';
import OTP from '@/components/auth/OTP';
import { LoginResponse } from '@/services';
import { signIn } from 'next-auth/react';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';
import { useLogin, useVerifyMFA } from '@/queries/auth';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';

type LoginStep = 'login' | 'otp';
export default function LoginPage() {
  const [step, setStep] = React.useState<LoginStep>('login');
  const [resendTimer, setResendTimer] = React.useState(30);
  const { mutate: login, isPending: isLoginPending, error: loginError, reset: resetLoginError } = useLogin();
  const {
    mutate: verifyMFA,
    isPending: isVerifyMFAPending,
    error: verifyMFError,
    reset: resetVerifyMFError,
  } = useVerifyMFA();

  const [loginResponse, setLoginResponse] = React.useState<LoginResponse | null>(null);

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: '',
      password: '',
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
    const verifyMFAData = {
      code: data.otp,
      method: loginResponse?.method as AuthenticationMethodEnum,
      email: loginForm.getValues('email'),
    };
    verifyMFA(verifyMFAData, {
      onSuccess: async (response) => {
        if (response.token) {
          await signIn('credentials', {
            token: response.token,
            callbackUrl: '/',
          });
        }
      },
    });
  };

  const loginOnSubmit = (data: LoginInput) => {
    login(data, {
      onSuccess: async (response) => {
        if (response.need2fa) {
          setStep('otp');
          setLoginResponse(response);
        } else {
          await signIn('credentials', {
            token: response.token,
            callbackUrl: '/',
          });
        }
      },
    });
  };

  const onResendOTP = () => {
    login(
      {
        email: loginForm.getValues('email'),
        password: loginForm.getValues('password'),
      },
      {
        onSuccess: (response) => {
          if (response.need2fa) {
            setResendTimer(30);
            setStep('otp');
            setLoginResponse(response);
          }
        },
      },
    );
  };

  React.useEffect(() => {
    if (resendTimer > 0 && step === 'otp') {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer, step]);

  useResetErrorOnChange(loginForm, resetLoginError);
  useResetErrorOnChange(otpForm, resetVerifyMFError);

  return step === 'login' ? (
    <Login form={loginForm} onSubmit={loginOnSubmit} isSubmitting={isLoginPending} error={loginError?.message} />
  ) : (
    loginResponse && (
      <OTP
        onResendOTP={onResendOTP}
        form={otpForm}
        loginResponse={loginResponse}
        onSubmit={otpOnSubmit}
        isSubmitting={isVerifyMFAPending}
        resendTimer={resendTimer}
        error={verifyMFError?.message}
      />
    )
  );
}
