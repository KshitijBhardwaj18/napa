'use client';

import { FormControl, FormMessage } from '@repo/ui/components/form';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Form, FormField, FormItem, FormLabel } from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Checkbox } from '@repo/ui/components/checkbox';
import { RegisterEmailInput } from '@repo/shared-types/types';
import { UseFormReturn } from 'react-hook-form';
import Link from 'next/link';
import LoadingButton from '../../general/LoadingButton';
import { Check } from 'lucide-react';
import AlertMessage from '@/components/general/AlertMessage';
import { DOCUMENTS } from '@repo/shared-types/constants';

interface EmailProps {
  form: UseFormReturn<RegisterEmailInput>;
  onSubmit: (data: RegisterEmailInput) => void;
  isSubmitting: boolean;
  error?: string | null;
}

const Email = ({ form, onSubmit, isSubmitting, error }: EmailProps) => {
  const isFormValid = form.formState.isValid;

  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader>
        <CardTitle>Create Your Account</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <FormField
              control={form.control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Email {field.value && !form.formState.errors.email && <Check className='size-4.5 text-green-500' />}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='your.email@example.com' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='agreeToTerms'
              render={({ field }) => (
                <FormItem className='flex flex-row items-center space-x-1'>
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <div className='space-y-1 leading-none'>
                    <FormLabel className='text-sm font-normal cursor-pointer text-primary'>
                      I agree to the{' '}
                      <Link href={DOCUMENTS.TERMS_AND_CONDITIONS} target='_blank' className='underline font-semibold'>
                        Terms & Conditions
                      </Link>{' '}
                      and{' '}
                      <Link href={DOCUMENTS.PRIVACY_POLICY} target='_blank' className='underline font-semibold'>
                        Privacy Policy
                      </Link>
                    </FormLabel>
                    <FormMessage />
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
              Create My Account
            </LoadingButton>
            <div className='flex items-center justify-center'>
              <p className='text-primary font-medium'>
                Already have an account?{' '}
                <Link href='/login' className='text-primary underline hover:text-primary/80 font-semibold'>
                  Log in
                </Link>
              </p>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default Email;
