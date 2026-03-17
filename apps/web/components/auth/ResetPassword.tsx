'use client';
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Logo } from '../icons';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ResetPasswordInput } from '@repo/shared-types/types';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { ResetPasswordSchema } from '@repo/shared-types/schemas';
import { Input } from '@repo/ui/components/input';
import LoadingButton from '../general/LoadingButton';
import { Eye, EyeOff } from 'lucide-react';
import { useResetPasswordByToken } from '@/queries/auth';
import AlertMessage from '../general/AlertMessage';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';
import { useRouter } from 'next/navigation';
import { calculatePasswordStrength } from '@/helpers/validation.helpers';
import { Progress } from '@repo/ui/components/progress';

interface ResetPasswordProps {
  token: string;
}

const ResetPassword = ({ token }: ResetPasswordProps) => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    mutate: resetPasswordByToken,
    isPending: isResetPasswordByTokenPending,
    error: resetPasswordByTokenError,
    reset: resetResetPasswordByTokenError,
  } = useResetPasswordByToken();
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
    mode: 'onChange',
  });

  const passwordStrength = calculatePasswordStrength(form.watch('password'));

  const passwordStrengthColors = {
    Weak: 'bg-destructive text-destructive-foreground',
    Medium: 'bg-yellow-500 text-yellow-foreground',
    Strong: 'bg-green-500 text-green-foreground',
  };

  const onSubmit = async (data: ResetPasswordInput) => {
    resetPasswordByToken(
      { token, ...data },
      {
        onSuccess: () => {
          router.push('/login');
        },
      },
    );
  };

  const isFormValid = form.formState.isValid;

  useResetErrorOnChange(form, resetResetPasswordByTokenError);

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
              name='password'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <div className='relative'>
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        placeholder='Enter your password'
                        className='pr-10'
                        {...field}
                      />
                      <button
                        type='button'
                        onClick={() => setShowPassword(!showPassword)}
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {!showPassword ? <EyeOff className='h-4 w-4' /> : <Eye className='h-4 w-4' />}
                      </button>
                    </div>
                  </FormControl>
                  <Progress
                    value={passwordStrength.score}
                    className='w-full mt-2'
                    indicatorClassName={passwordStrengthColors[passwordStrength.label]}
                  />
                  <div className='flex justify-between items-center'>
                    <p className='text-sm text-muted-foreground'>Password Strength: {passwordStrength.label}</p>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='confirmPassword'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <div className='relative'>
                      <Input
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder='Confirm your password'
                        className='pr-10'
                        {...field}
                      />
                      <button
                        type='button'
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {!showConfirmPassword ? <EyeOff className='h-4 w-4' /> : <Eye className='h-4 w-4' />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {resetPasswordByTokenError && (
              <AlertMessage message={resetPasswordByTokenError.message} variant='destructive' />
            )}
            <LoadingButton
              type='submit'
              size='lg'
              className='w-full'
              disabled={!isFormValid || isResetPasswordByTokenPending}
              isLoading={isResetPasswordByTokenPending}
            >
              Reset Password
            </LoadingButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default ResetPassword;
