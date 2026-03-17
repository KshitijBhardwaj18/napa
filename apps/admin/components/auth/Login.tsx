import { FormControl, FormMessage } from '@repo/ui/components/form';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Form, FormField, FormItem, FormLabel } from '@repo/ui/components/form';
import React, { useEffect } from 'react';
import { Input } from '@repo/ui/components/input';
import { UseFormReturn } from 'react-hook-form';
import LoadingButton from '../general/LoadingButton';
import AlertMessage from '../general/AlertMessage';
import { AdminEmailType } from '@/app/(auth)/login/page';
interface LoginProps {
  form: UseFormReturn<AdminEmailType>;
  onSubmit: (data: AdminEmailType) => void;
  isSubmitting: boolean;
  error?: string | null;
}

const Login = ({ form, onSubmit, isSubmitting, error }: LoginProps) => {
  const isFormValid = form.formState.isValid;

  useEffect(() => {
    form.reset({
      email: '',
    });
  }, [form]);

  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader>
        <CardTitle>Admin Login</CardTitle>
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
                    <Input autoComplete='email' placeholder='admin@example.com' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <AlertMessage message={error} variant='destructive' />}
            <LoadingButton
              variant='default'
              type='submit'
              size={'lg'}
              className='w-full rounded-lg'
              disabled={!isFormValid || isSubmitting}
              isLoading={isSubmitting}
            >
              Send OTP
            </LoadingButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default Login;
