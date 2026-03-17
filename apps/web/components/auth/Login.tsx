import { FormControl, FormMessage } from '@repo/ui/components/form';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Form, FormField, FormItem, FormLabel } from '@repo/ui/components/form';
import React, { useEffect, useState } from 'react';
import { Input } from '@repo/ui/components/input';
import { Eye, EyeOff } from 'lucide-react';
import { LoginInput } from '@repo/shared-types/types';
import { UseFormReturn } from 'react-hook-form';
import Link from 'next/link';
import LoadingButton from '../general/LoadingButton';
import AlertMessage from '../general/AlertMessage';

interface LoginProps {
  form: UseFormReturn<LoginInput>;
  onSubmit: (data: LoginInput) => void;
  isSubmitting: boolean;
  error?: string | null;
}

const Login = ({ form, onSubmit, isSubmitting, error }: LoginProps) => {
  const [showPassword, setShowPassword] = useState(false);

  const isFormValid = form.formState.isValid;

  useEffect(() => {
    form.reset({
      email: '',
      password: '',
    });
  }, []);

  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader>
        <CardTitle>Log In</CardTitle>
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
                    <Input autoComplete='username' placeholder='your.email@example.com' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
                        autoComplete='current-password'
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
                  <div className='flex items-center gap-2 w-full'>
                    <FormMessage />
                    <Link
                      href='/forgot-password'
                      className='text-sm text-primary font-medium hover:text-primary/80 transition-colors ml-auto'
                    >
                      Forgot Password?
                    </Link>
                  </div>
                </FormItem>
              )}
            />
            {error && <AlertMessage message={error} variant='destructive' />}
            <LoadingButton
              type='submit'
              size={'lg'}
              className='w-full'
              disabled={!isFormValid || isSubmitting}
              isLoading={isSubmitting}
            >
              Login
            </LoadingButton>
            <div className='flex items-center justify-center'>
              <p className='text-primary font-medium'>
                Don't have an account?{' '}
                <Link href='/register' className='text-primary underline hover:text-primary/80 font-semibold'>
                  Register
                </Link>
              </p>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default Login;
