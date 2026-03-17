import { UseFormReturn } from 'react-hook-form';
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card';
import { FormField, FormItem, FormMessage, FormControl, Form } from '@repo/ui/components/form';
import LoadingButton from '../../general/LoadingButton';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@repo/ui/components/input-otp';
import { hidePhone } from '@/utils/string.utils';
import { RegisterTextMFAInput } from '@repo/shared-types/types';
import AlertMessage from '@/components/general/AlertMessage';

interface TextMFAProps {
  form: UseFormReturn<RegisterTextMFAInput>;
  phone: string;
  onSubmit: (data: RegisterTextMFAInput) => void;
  isSubmitting: boolean;
  resendTimer: number;
  onResendOTP: () => void;
  onChangeMFA: () => void;
  error?: string | null;
}

const TextMFA = ({
  form,
  phone,
  onSubmit,
  isSubmitting,
  resendTimer,
  onResendOTP,
  onChangeMFA,
  error,
}: TextMFAProps) => {
  phone = hidePhone(phone);
  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader>
        <div className='flex justify-between items-center'>
          <CardTitle>One-Time Password Verification</CardTitle>
          <span className='text-primary font-bold cursor-pointer underline text-sm' onClick={onChangeMFA}>
            Change Security Settings
          </span>
        </div>
        <CardDescription className='text-foreground mt-4'>
          We've sent a 6-digit code to {phone}. Enter it below to verify your phone number.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <FormField
              control={form.control}
              name='code'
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
                <span className='text-sm text-foreground font-medium'>Resend code in {resendTimer} seconds</span>
              ) : (
                <span className='text-foreground font-semibold cursor-pointer underline text-sm' onClick={onResendOTP}>
                  Resend Code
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
              Verify Phone Number
            </LoadingButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default TextMFA;
