import { UseFormReturn } from 'react-hook-form';
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card';
import { FormField, FormItem, FormMessage, FormControl, Form } from '@repo/ui/components/form';
import LoadingButton from '../../general/LoadingButton';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@repo/ui/components/input-otp';
import { hideEmail } from '@/utils/string.utils';
import { RegisterVerifyInput } from '@repo/shared-types/types';
import { Button } from '@repo/ui/components/button';
import { CheckCircle } from 'lucide-react';
import { Separator } from '@repo/ui/components/separator';
import AlertMessage from '@/components/general/AlertMessage';

interface VerifyProps {
  form: UseFormReturn<RegisterVerifyInput>;
  email: string;
  onSubmit: (data: RegisterVerifyInput) => void;
  isSubmitting: boolean;
  resendTimer: number;
  onResendOTP: () => void;
  onChangeEmail: () => void;
  verifySuccess: boolean;
  setNextStep: () => void;
  error?: string | null;
}

const Verify = ({
  form,
  email,
  onSubmit,
  isSubmitting,
  resendTimer,
  onResendOTP,
  onChangeEmail,
  verifySuccess,
  setNextStep,
  error,
}: VerifyProps) => {
  email = hideEmail(email);
  return verifySuccess ? (
    <VerifySuccess setNextStep={setNextStep} />
  ) : (
    <Card className='w-full max-w-2xl'>
      <CardHeader>
        <div className='flex justify-between items-center'>
          <CardTitle>Verify Your Email</CardTitle>
          <span className='text-primary font-bold cursor-pointer underline text-sm' onClick={onChangeEmail}>
            Change email
          </span>
        </div>
        <CardDescription className='text-foreground mt-4'>
          We've sent a 6-digit code to {email}. Please enter it below.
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
            <div className='flex justify-center items-center'>
              {resendTimer > 0 ? (
                <span className='text-sm text-foreground font-medium'>Resend available in {resendTimer} seconds</span>
              ) : (
                <span className='text-foreground font-semibold cursor-pointer underline text-sm' onClick={onResendOTP}>
                  Resend OTP
                </span>
              )}
            </div>
            {error && <AlertMessage message={error} variant='destructive' />}
            <LoadingButton
              type='submit'
              size={'lg'}
              className='w-full'
              disabled={!form.formState.isValid || isSubmitting}
              isLoading={isSubmitting}
            >
              Verify Email
            </LoadingButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

const VerifySuccess = ({ setNextStep }: { setNextStep: () => void }) => {
  return (
    <Card className='w-full max-w-2xl'>
      <CardContent className='flex flex-col items-center justify-center gap-4'>
        <span className='flex items-center justify-center gap-2 bg-green-500/10 p-4 rounded-full'>
          <CheckCircle className='size-8 text-green-500' />
        </span>
        <p className='text-primary text-center text-xl font-medium'>
          All set! Your email has been verified. Please continue to create your password to complete the setup.
        </p>
        <Separator />
        <Button onClick={setNextStep} className='w-full'>
          Create Password
        </Button>
      </CardContent>
    </Card>
  );
};

export default Verify;
