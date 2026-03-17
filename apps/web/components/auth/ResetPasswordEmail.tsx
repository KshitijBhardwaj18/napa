'use client';
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Logo } from '../icons';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ResetPasswordEmailInput } from '@repo/shared-types/types';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { ResetPasswordEmailSchema } from '@repo/shared-types/schemas';
import { Input } from '@repo/ui/components/input';
import LoadingButton from '../general/LoadingButton';
import Link from 'next/link';
import { useSendResetPasswordEmail } from '@/queries/auth';
import AlertMessage from '../general/AlertMessage';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';

const ResetPasswordEmail = () => {
  const {
    mutate: sendResetPasswordEmail,
    isPending: isSendResetPasswordEmailPending,
    error: sendResetPasswordEmailError,
    reset: resetSendResetPasswordEmailError,
  } = useSendResetPasswordEmail();
  const form = useForm<ResetPasswordEmailInput>({
    resolver: zodResolver(ResetPasswordEmailSchema),
    defaultValues: {
      email: '',
    },
    mode: 'onChange',
  });
  const [isSuccess, setIsSuccess] = useState(false);

  const onSubmit = (data: ResetPasswordEmailInput) => {
    sendResetPasswordEmail(data, {
      onSuccess: () => {
        setIsSuccess(true);
      },
    });
  };

  const isFormValid = form.formState.isValid;

  useResetErrorOnChange(form, resetSendResetPasswordEmailError);

  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader>
        <div className='flex flex-col items-center justify-center gap-2'>
          <Logo className='w-16 h-16' />
          <CardTitle>Reset Password</CardTitle>
          <CardDescription className='text-primary text-base'>
            Simple, secure financial management designed for you
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <FormField
              control={form.control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder='your.email@example.com' {...field} disabled={isSuccess} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {sendResetPasswordEmailError && (
              <AlertMessage message={sendResetPasswordEmailError.message} variant='destructive' />
            )}
            <LoadingButton
              type='submit'
              size='lg'
              className='w-full'
              disabled={!isFormValid || isSuccess || isSendResetPasswordEmailPending}
              isLoading={isSendResetPasswordEmailPending}
            >
              {isSuccess ? 'Email Sent' : 'Send Password Reset Link'}
            </LoadingButton>
            <div className='flex items-center justify-center'>
              <Link
                href='/login'
                className='text-sm w-fit text-primary text-center hover:text-primary/80 transition-colors underline font-semibold'
              >
                Use your Password instead
              </Link>
            </div>
            {isSuccess && (
              <div className='flex items-center justify-center bg-secondary/10 p-2 rounded-lg border border-secondary/10'>
                <p className='text-primary text-center'>
                  Password reset link sent to your email address. Please check your inbox.
                </p>
              </div>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default ResetPasswordEmail;
