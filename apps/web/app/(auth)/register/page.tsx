'use client';

import Complete from '@/components/auth/register/Complete';
import Email from '@/components/auth/register/Email';
import MFA from '@/components/auth/register/MFA';
import Password from '@/components/auth/register/Password';
import Profile from '@/components/auth/register/Profile';
import Verify from '@/components/auth/register/Verify';
import {
  RegisterEmailInput,
  RegisterPasswordInput,
  RegisterProfileInput,
  RegisterStep,
  RegisterVerifyInput,
  UserType,
} from '@repo/shared-types/types';
import {
  RegisterEmailSchema,
  RegisterPasswordSchema,
  RegisterProfileSchema,
  RegisterVerifySchema,
} from '@repo/shared-types/schemas';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo } from 'react';
import { Progress } from '@repo/ui/components/progress';
import { useSendOTPForEmail, useVerifyOtpForEmail, useCreatePassword, useCreateProfile } from '@/queries/auth';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';

const mapStepToNumber: Record<RegisterStep, number> = {
  email: 1,
  verify: 2,
  password: 3,
  profile: 4,
  mfa: 5,
};

const TOTAL_STEPS = Object.keys(mapStepToNumber).length;

const RegisterPage = () => {
  const [step, setStep] = React.useState<RegisterStep | undefined>('email');
  const [resendTimer, setResendTimer] = React.useState(30);
  const [verifySuccess, setVerifySuccess] = React.useState(false);
  const [isAllSet, setIsAllSet] = React.useState(false);
  const [nextStep, setNextStep] = React.useState<RegisterStep | undefined>(undefined);
  const [token, setToken] = React.useState<string | undefined>(undefined);
  const [user, setUser] = React.useState<UserType | undefined>(undefined);

  const {
    mutate: sendOTPForEmail,
    isPending: isSendOTPForEmailPending,
    error: sendOTPForEmailError,
    reset: resetSendOTPForEmailError,
  } = useSendOTPForEmail();
  const {
    mutate: verifyOtpForEmail,
    isPending: isVerifyOtpForEmailPending,
    error: verifyOtpForEmailError,
    reset: resetVerifyOtpForEmailError,
  } = useVerifyOtpForEmail();
  const {
    mutate: createPassword,
    isPending: isCreatePasswordPending,
    error: createPasswordError,
    reset: resetCreatePasswordError,
  } = useCreatePassword();
  const {
    mutate: createProfile,
    isPending: isCreateProfilePending,
    error: createProfileError,
    reset: resetCreateProfileError,
  } = useCreateProfile();

  const progress = useMemo(() => {
    if (!step) return 0;
    return (mapStepToNumber[step] / TOTAL_STEPS) * 100;
  }, [step]);

  useEffect(() => {
    if (resendTimer > 0 && step === 'verify') {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer, step]);

  const emailForm = useForm<RegisterEmailInput>({
    resolver: zodResolver(RegisterEmailSchema),
    defaultValues: {
      email: '',
      agreeToTerms: false,
    },
    mode: 'onTouched',
  });

  const verifyForm = useForm<RegisterVerifyInput>({
    resolver: zodResolver(RegisterVerifySchema),
    defaultValues: {
      otp: '',
    },
    mode: 'onChange',
  });

  const passwordForm = useForm<RegisterPasswordInput>({
    resolver: zodResolver(RegisterPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const profileForm = useForm<RegisterProfileInput>({
    resolver: zodResolver(RegisterProfileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phoneNumber: '+1',
    },
    mode: 'onTouched',
  });

  const emailOnSubmit = (data: RegisterEmailInput) => {
    sendOTPForEmail(data, {
      onSuccess: () => {
        setStep('verify');
      },
    });
  };

  const verifyOnSubmit = async (data: RegisterVerifyInput) => {
    verifyOtpForEmail(
      {
        email: emailForm.getValues('email'),
        agreeToTerms: emailForm.getValues('agreeToTerms'),
        otp: data.otp,
      },
      {
        onSuccess: (response) => {
          setToken(response.token);
          setUser(response.user);
          if (response.step === 'password') {
            setVerifySuccess(true);
            setNextStep(response.step);
          } else {
            setStep(response.step);
          }
        },
      },
    );
  };

  const passwordOnSubmit = async (data: RegisterPasswordInput) => {
    createPassword(
      {
        token: token || '',
        confirmPassword: data.confirmPassword,
        password: data.password,
      },
      {
        onSuccess: () => {
          setStep('profile');
        },
      },
    );
  };

  const profileOnSubmit = async (data: RegisterProfileInput) => {
    const profileData = {
      token: token || '',
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber,
    };
    createProfile(profileData, {
      onSuccess: () => {
        setStep('mfa');
      },
    });
  };

  const onResendOTP = async () => {
    sendOTPForEmail(
      {
        email: emailForm.getValues('email'),
        agreeToTerms: emailForm.getValues('agreeToTerms'),
      },
      {
        onSuccess: () => {
          setResendTimer(30);
        },
      },
    );
  };

  useResetErrorOnChange(emailForm, resetSendOTPForEmailError);
  useResetErrorOnChange(verifyForm, resetVerifyOtpForEmailError);
  useResetErrorOnChange(passwordForm, resetCreatePasswordError);
  useResetErrorOnChange(profileForm, resetCreateProfileError);

  return (
    <div className='w-full max-w-2xl space-y-6'>
      {!isAllSet && step && (
        <div className='space-y-2'>
          <Progress value={progress} />
          <p className='text-muted-foreground text-center font-medium'>
            Step {mapStepToNumber[step]} of {TOTAL_STEPS}
          </p>
        </div>
      )}
      {step === 'email' && (
        <Email
          error={sendOTPForEmailError?.message}
          form={emailForm}
          onSubmit={emailOnSubmit}
          isSubmitting={isSendOTPForEmailPending}
        />
      )}
      {step === 'verify' && (
        <Verify
          error={verifyOtpForEmailError?.message}
          form={verifyForm}
          email={emailForm.getValues('email') || user?.email || ''}
          onSubmit={verifyOnSubmit}
          isSubmitting={isVerifyOtpForEmailPending}
          verifySuccess={verifySuccess}
          setNextStep={() => setStep(nextStep)}
          resendTimer={resendTimer}
          onResendOTP={onResendOTP}
          onChangeEmail={() => setStep('email')}
        />
      )}
      {step === 'password' && (
        <Password
          error={createPasswordError?.message}
          form={passwordForm}
          onSubmit={passwordOnSubmit}
          isSubmitting={isCreatePasswordPending}
        />
      )}
      {step === 'profile' && (
        <Profile
          error={createProfileError?.message}
          form={profileForm}
          onSubmit={profileOnSubmit}
          isSubmitting={isCreateProfilePending}
        />
      )}
      {step === 'mfa' && (
        <MFA
          token={token || ''}
          email={user?.email || emailForm.getValues('email')}
          phone={user?.phoneNumber || profileForm.getValues('phoneNumber')}
          setStep={setStep}
          onComplete={() => {
            setIsAllSet(true);
            setStep(undefined);
          }}
        />
      )}
      {isAllSet && <Complete />}
    </div>
  );
};

export default RegisterPage;
