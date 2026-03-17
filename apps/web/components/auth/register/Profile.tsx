'use client';

import LoadingButton from '@/components/general/LoadingButton';
import { RegisterProfileInput } from '@repo/shared-types/types';
import { PhoneInput } from '@repo/ui/components/phone-input';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Separator } from '@repo/ui/components/separator';
import { UseFormReturn } from 'react-hook-form';
import AlertMessage from '@/components/general/AlertMessage';

interface ProfileProps {
  form: UseFormReturn<RegisterProfileInput>;
  onSubmit: (data: RegisterProfileInput) => void;
  isSubmitting: boolean;
  error?: string | null;
}

const Profile = ({ form, onSubmit, isSubmitting, error }: ProfileProps) => {
  const isFormValid = form.formState.isValid;

  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader className='space-y-1'>
        <CardTitle className='text-2xl'>Tell Us About You</CardTitle>
        <p className='text-foreground font-medium'>Personal Information</p>
        <Separator className='-mt-2' />
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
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
            {error && <AlertMessage message={error} variant='destructive' />}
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

export default Profile;
