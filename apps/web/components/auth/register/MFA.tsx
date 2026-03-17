'use client';

import LoadingButton from '@/components/general/LoadingButton';
import { hideEmail, hidePhone } from '@/utils/string.utils';
import { Separator } from '@repo/ui/components/separator';
import { Button } from '@repo/ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import { Label } from '@repo/ui/components/label';
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group';
import { cn } from '@repo/ui/lib/utils';
import { BrickWallShield, CheckCircle, Mail, Smartphone } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { RegisterTextMFASchema } from '@repo/shared-types/schemas';
import { RegisterTextMFAInput } from '@repo/shared-types/types';
import { useForm } from 'react-hook-form';
import TextMFA from './TextMFA';
import { RegisterStep } from '@repo/shared-types/types';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';
import { useCreateMFA, useSkipMFA, useVerifyMFA } from '@/queries/auth';
import AlertMessage from '@/components/general/AlertMessage';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';

interface MFAProps {
  email: string;
  phone: string;
  setStep: (step: RegisterStep) => void;
  token: string;
  onComplete: () => void;
}

const MFA = ({ email, phone, setStep, token, onComplete }: MFAProps) => {
  const [selectedMethod, setSelectedMethod] = useState<AuthenticationMethodEnum>(AuthenticationMethodEnum.TEXT);
  const [showEmailConfirmation, setShowEmailConfirmation] = useState(false);
  const [isMFAConfirmed, setIsMFAConfirmed] = useState(false);
  const [showTextMFA, setShowTextMFA] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);

  const { mutate: createMFA, isPending: isCreateMFAPending, error: createMFError } = useCreateMFA();
  const { mutate: skipMFA, isPending: isSkipMFAPending, error: skipMFError } = useSkipMFA();
  const {
    mutate: verifyMFA,
    isPending: isVerifyMFAPending,
    error: verifyMFError,
    reset: resetVerifyMFError,
  } = useVerifyMFA();

  const textMFAForm = useForm<RegisterTextMFAInput>({
    resolver: zodResolver(RegisterTextMFASchema),
    defaultValues: {
      code: '',
    },
    mode: 'onChange',
  });

  const onEmailConfirmation = async () => {
    createMFA(
      {
        method: selectedMethod,
        token: token || '',
      },
      {
        onSuccess: () => {
          setIsMFAConfirmed(true);
        },
      },
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMethod === AuthenticationMethodEnum.EMAIL) {
      setShowEmailConfirmation(true);
      return;
    } else {
      createMFA(
        {
          method: selectedMethod,
          token: token || '',
        },
        {
          onSuccess: () => {
            setShowTextMFA(true);
          },
        },
      );
    }
  };

  const onResendOTP = () => {
    createMFA(
      {
        method: selectedMethod,
        token: token || '',
      },
      {
        onSuccess: () => {
          setResendTimer(30);
        },
      },
    );
  };

  const onSkip = () => {
    skipMFA(
      { token: token || '' },
      {
        onSuccess: () => {
          onComplete();
        },
      },
    );
  };

  useEffect(() => {
    if (resendTimer > 0 && showTextMFA) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer, showTextMFA]);

  const onSubmit = (data: RegisterTextMFAInput) => {
    verifyMFA(
      {
        code: data.code,
        method: selectedMethod,
        email: email,
      },
      {
        onSuccess: () => {
          setIsMFAConfirmed(true);
        },
      },
    );
  };

  useResetErrorOnChange(textMFAForm, resetVerifyMFError);

  return (
    <>
      {isMFAConfirmed ? (
        <MFAComfirmed
          method={selectedMethod}
          value={selectedMethod === AuthenticationMethodEnum.EMAIL ? email : phone}
          onDone={onComplete}
        />
      ) : showTextMFA ? (
        <TextMFA
          form={textMFAForm}
          phone={phone}
          onSubmit={onSubmit}
          isSubmitting={isVerifyMFAPending}
          resendTimer={resendTimer}
          onResendOTP={onResendOTP}
          onChangeMFA={() => {
            setShowTextMFA(false);
            setResendTimer(30);
            setStep('mfa');
          }}
          error={verifyMFError?.message}
        />
      ) : (
        <>
          <Card className='w-full max-w-2xl'>
            <CardHeader className='space-y-1'>
              <CardTitle className='text-2xl'>Add Extra Security (Optional)</CardTitle>
              <p className='text-muted-foreground text-sm'>
                Protect your account using a 6-digit code each time you log in
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className='space-y-6'>
                <RadioGroup
                  value={selectedMethod}
                  onValueChange={(value) => setSelectedMethod(value as AuthenticationMethodEnum)}
                  className='space-y-1'
                >
                  <Label
                    htmlFor={AuthenticationMethodEnum.TEXT}
                    className={cn(
                      'flex cursor-pointer items-center gap-4 rounded-lg p-4 transition-colors bg-secondary/5',
                    )}
                  >
                    <RadioGroupItem value={AuthenticationMethodEnum.TEXT} id={AuthenticationMethodEnum.TEXT} />
                    <div className='flex flex-1 items-center justify-between'>
                      <div className='space-y-0.5'>
                        <p className='font-semibold'>Text Code</p>
                        <p className='text-muted-foreground text-sm'>Receive a code via text message</p>
                      </div>
                      <Smartphone className='text-primary h-5 w-5' />
                    </div>
                  </Label>

                  <Label
                    htmlFor={AuthenticationMethodEnum.EMAIL}
                    className={cn(
                      'flex cursor-pointer items-center gap-4 rounded-lg p-4 transition-colors bg-secondary/5',
                    )}
                  >
                    <RadioGroupItem value={AuthenticationMethodEnum.EMAIL} id={AuthenticationMethodEnum.EMAIL} />
                    <div className='flex flex-1 items-center justify-between'>
                      <div className='space-y-0.5'>
                        <p className='font-semibold'>Email Code</p>
                        <p className='text-muted-foreground text-sm'>Receive a code via email</p>
                      </div>
                      <Mail className='text-primary h-5 w-5' />
                    </div>
                  </Label>
                </RadioGroup>

                <div className='text-primary rounded-lg bg-secondary/10 p-3 text-sm border-secondary/10 border-2'>
                  Important: Message and data rates may apply when you use text code for verification
                </div>

                <div className='flex flex-col items-center gap-3'>
                  <LoadingButton type='submit' size='lg' className='w-full' isLoading={isCreateMFAPending}>
                    Enable Extra Security
                  </LoadingButton>
                  <LoadingButton
                    type='button'
                    variant={'ghost'}
                    onClick={onSkip}
                    className='w-full'
                    isLoading={isSkipMFAPending}
                  >
                    Skip for Now
                  </LoadingButton>
                  {skipMFError && <AlertMessage message={skipMFError.message} variant='destructive' />}
                  <p className='text-yellow-600 text-sm font-medium'>Skipping makes your account less secure</p>
                </div>
              </form>
            </CardContent>
          </Card>
          <EmailConfirmation
            isOpen={showEmailConfirmation}
            onClose={() => setShowEmailConfirmation(false)}
            email={email}
            onConfirm={onEmailConfirmation}
            isLoading={isCreateMFAPending}
            error={createMFError?.message}
          />
        </>
      )}
    </>
  );
};

const EmailConfirmation = ({
  isOpen,
  onClose,
  email,
  onConfirm,
  isLoading,
  error,
}: {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  onConfirm: () => void;
  isLoading: boolean;
  error?: string | null;
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-lg'>
        <DialogHeader className='flex flex-col items-center text-center'>
          <div className='bg-primary/10 mb-4 rounded-full p-4'>
            <BrickWallShield className='text-secondary h-8 w-8' />
          </div>
          <DialogTitle className='text-xl'>Two-Factor Authentication (Email)</DialogTitle>
          <DialogDescription className='text-primary text-sm'>
            Are you sure you want to use {email} as your MFA email?
          </DialogDescription>
        </DialogHeader>
        {error && <AlertMessage message={error} variant='destructive' />}
        <div className='flex flex-col gap-3 pt-2'>
          <LoadingButton onClick={onConfirm} className='w-full' isLoading={isLoading}>
            Confirm
          </LoadingButton>
          <Button variant='outline' onClick={onClose} className='w-full'>
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const MFAComfirmed = ({
  method,
  value,
  onDone,
}: {
  method: AuthenticationMethodEnum;
  value: string;
  onDone: () => void;
}) => {
  if (method === AuthenticationMethodEnum.EMAIL) {
    value = hideEmail(value);
  } else {
    value = hidePhone(value);
  }
  return (
    <Card className='w-full max-w-2xl'>
      <CardContent className='flex flex-col items-center justify-center gap-4'>
        <span className='flex items-center justify-center gap-2 bg-green-500/10 p-4 rounded-full'>
          <CheckCircle className='size-8 text-green-500' />
        </span>
        <p className='text-primary text-center text-xl font-medium'>
          Extra security is now enabled. Verification code will be sent to {value} when you log in to the Sentinel
          application.
        </p>
        <Separator />
        <Button onClick={onDone} className='w-full'>
          Done
        </Button>
      </CardContent>
    </Card>
  );
};

export default MFA;
