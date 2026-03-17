'use client';

import LoadingButton from '@/components/general/LoadingButton';
import { DelegateProfileInput } from '@repo/shared-types/types';
import { PhoneInput } from '@repo/ui/components/phone-input';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Separator } from '@repo/ui/components/separator';
import { UseFormReturn } from 'react-hook-form';
import { Checkbox } from '@repo/ui/components/checkbox';
import Link from 'next/link';
import AlertMessage from '@/components/general/AlertMessage';
import { DOCUMENTS } from '@repo/shared-types/constants';

interface DelegateProfileProps {
  form: UseFormReturn<DelegateProfileInput>;
  onSubmit: (data: DelegateProfileInput) => void;
  isSubmitting: boolean;
  error?: string | null;
}

const DelegateProfile = ({ form, onSubmit, isSubmitting, error }: DelegateProfileProps) => {
  const isFormValid = form.formState.isValid;

  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader className='space-y-1'>
        <CardTitle className='text-2xl'>Confirm Your Delegate Access</CardTitle>
        <p className='text-foreground font-medium'>Delegate Personal Information</p>
        <Separator className='-mt-2' />
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            {error && <AlertMessage message={error} />}
            <FormField
              control={form.control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder='johndoe@gmail.com' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='firstName'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder='John' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='lastName'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder='Doe' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name='phoneNumber'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobile Phone Number</FormLabel>
                  <FormControl>
                    <PhoneInput
                      placeholder='+15551234567'
                      defaultCountry='US'
                      {...field}
                      onChange={(value: string) => {
                        field.onChange(value);
                        form.trigger('phoneNumber');
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='acceptTerms'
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
            <LoadingButton
              type='submit'
              size='lg'
              className='w-full'
              disabled={!isFormValid || isSubmitting}
              isLoading={isSubmitting}
            >
              Save & Continue
            </LoadingButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default DelegateProfile;
