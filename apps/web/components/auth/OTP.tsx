import { OTPInput } from '@repo/shared-types/types';
import { UseFormReturn } from 'react-hook-form';
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card';
import { FormField, FormItem, FormMessage, FormControl, Form } from '@repo/ui/components/form';
import LoadingButton from '../general/LoadingButton';
import { LoginResponse } from '@/services';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@repo/ui/components/input-otp';
import { hideEmail, hidePhone } from '@/utils/string.utils';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';
import AlertMessage from '../general/AlertMessage';

interface OTPProps {
  form: UseFormReturn<OTPInput>;
  onSubmit: (data: OTPInput) => void;
  loginResponse: LoginResponse;
  isSubmitting: boolean;
  onResendOTP: () => void;
  resendTimer: number;
  error?: string | null;
}

const OTP = ({ form, loginResponse, onSubmit, isSubmitting, onResendOTP, resendTimer, error }: OTPProps) => {
  const email = hideEmail(loginResponse?.user?.email || '');
  const phone = hidePhone(loginResponse?.user?.phoneNumber || '');
  const type = loginResponse?.method;

  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader className='text-center'>
        <CardTitle>One-Time Password Verification</CardTitle>
        <CardDescription className='text-foreground mt-4'>
          {' '}
          A 6-digit code has been sent to {type === AuthenticationMethodEnum.EMAIL ? email : phone}. Enter it below to
          verify your {type === AuthenticationMethodEnum.EMAIL ? 'email' : 'phone number'}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <FormField
              control={form.control}
              name='otp'
              render={({ field }) => (
                <FormItem className='flex w-full flex-col items-center justify-center gap-4'>
                  <FormControl>
                    <InputOTP autoFocus value={field.value} onChange={field.onChange} maxLength={6}>
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <AlertMessage message={error} variant='destructive' />}
            <div className='flex justify-center items-center'>
              {resendTimer > 0 ? (
                <span className='text-sm text-foreground font-medium'>Resend available in {resendTimer} seconds</span>
              ) : (
                <span className='text-foreground font-semibold cursor-pointer underline text-sm' onClick={onResendOTP}>
                  Resend OTP
                </span>
              )}
            </div>
            {type === AuthenticationMethodEnum.TEXT && (
              <div className='flex justify-center items-center bg-secondary/10 text-primary p-2 rounded-lg text-sm border-secondary/10 border-2'>
                Important: Message and data rates may apply when you use text code for verification
              </div>
            )}
            <LoadingButton
              type='submit'
              size={'lg'}
              className='w-full'
              disabled={!form.formState.isValid || isSubmitting}
              isLoading={isSubmitting}
            >
              Verify {type === AuthenticationMethodEnum.EMAIL ? 'Email' : 'Phone Number'}
            </LoadingButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default OTP;
