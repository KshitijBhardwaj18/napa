'use client';

import Complete from '@/components/auth/register/Complete';
import MFA from './MFA';
import Password from '@/components/auth/register/Password';
import { DelegateProfileInput, RegisterPasswordInput } from '@repo/shared-types/types';
import { DelegateProfileSchema, RegisterPasswordSchema } from '@repo/shared-types/schemas';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import DelegateProfile from './Profile';
import { useCreatePassword, useCreateProfile } from '@/queries/delegate';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';

interface DelegateRegisterProps {
  token: string;
}

export type DelegateRegisterStep = 'profile' | 'password' | 'mfa';

const DelegateRegister = ({ token }: DelegateRegisterProps) => {
  const [step, setStep] = React.useState<DelegateRegisterStep | undefined>('profile');
  const [isAllSet, setIsAllSet] = React.useState(false);

  const {
    mutate: createProfile,
    isPending: isCreateProfilePending,
    error: createProfileError,
    reset: resetCreateProfileError,
  } = useCreateProfile();
  const {
    mutate: createPassword,
    isPending: isCreatePasswordPending,
    error: createPasswordError,
    reset: resetCreatePasswordError,
  } = useCreatePassword();

  const delegateProfileForm = useForm<DelegateProfileInput>({
    resolver: zodResolver(DelegateProfileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      acceptTerms: false,
    },
    mode: 'onTouched',
  });

  const passwordForm = useForm<RegisterPasswordInput>({
    resolver: zodResolver(RegisterPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const passwordOnSubmit = (data: RegisterPasswordInput) => {
    createPassword(
      {
        token: token || '',
        confirmPassword: data.confirmPassword,
        password: data.password,
      },
      {
        onSuccess: () => {
          setStep('mfa');
        },
      },
    );
  };

  const profileOnSubmit = async (data: DelegateProfileInput) => {
    const profileData = {
      token: token || '',
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber,
      acceptTerms: data.acceptTerms,
      email: data.email,
    };
    createProfile(profileData, {
      onSuccess: () => {
        setStep('password');
      },
    });
  };

  const onMFAEnable = async () => {
    setStep(undefined);
    setIsAllSet(true);
  };

  useResetErrorOnChange(delegateProfileForm, resetCreateProfileError);
  useResetErrorOnChange(passwordForm, resetCreatePasswordError);

  return (
    <div className='w-full max-w-2xl space-y-6'>
      {step === 'password' && (
        <Password
          form={passwordForm}
          onSubmit={passwordOnSubmit}
          isSubmitting={isCreatePasswordPending}
          error={createPasswordError?.message}
        />
      )}
      {step === 'profile' && (
        <DelegateProfile
          form={delegateProfileForm}
          onSubmit={profileOnSubmit}
          isSubmitting={isCreateProfilePending}
          error={createProfileError?.message}
        />
      )}
      {step === 'mfa' && (
        <MFA
          token={token || ''}
          onEnable={onMFAEnable}
          setStep={setStep}
          email={delegateProfileForm.getValues('email')}
          phone={delegateProfileForm.getValues('phoneNumber')}
        />
      )}
      {isAllSet && <Complete />}
    </div>
  );
};

export default DelegateRegister;
