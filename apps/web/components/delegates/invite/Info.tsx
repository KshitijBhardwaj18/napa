'use client';
import { FormControl, FormMessage } from '@repo/ui/components/form';
import { DelegateInvitationInput } from '@repo/shared-types/types';
import { Form, FormField, FormItem, FormLabel } from '@repo/ui/components/form';
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Input } from '@repo/ui/components/input';
import { PhoneInput } from '@repo/ui/components/phone-input';
import { Button } from '@repo/ui/components/button';
import { DialogDescription, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import LoadingButton from '@/components/general/LoadingButton';
import AlertMessage from '@/components/general/AlertMessage';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';

interface InfoProps {
  form: UseFormReturn<DelegateInvitationInput>;
  onSubmit: (data: DelegateInvitationInput) => void;
  onClose: () => void;
  isSubmitting: boolean;
  error?: string | null;
}

const Info = ({ form, onSubmit, onClose, isSubmitting, error }: InfoProps) => {
  const isFormValid = form.formState.isValid;

  const relationshipOptions = ['Child', 'Spouse', 'Relative', 'Friend', 'Advisor', 'Other'];

  return (
    <>
      <DialogHeader>
        <DialogTitle>Invite a Trusted Delegate</DialogTitle>
        <DialogDescription>
          A delegate is a trusted person who can help you monitor and manage your accounts.
        </DialogDescription>
      </DialogHeader>
      <div className='p-4 border border-secondary/20 rounded-lg bg-secondary/10 text-sm text-primary'>
        <strong>Note:</strong> The person you invite will receive a secure email containing an invitation link. They
        must use this link to securely access your account information.
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
          <div className='grid grid-cols-2 gap-4'>
            <FormField
              control={form.control}
              name='firstName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Delegate&apos;s First Name</FormLabel>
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
                  <FormLabel>Delegate&apos;s Last Name</FormLabel>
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
            name='email'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Delegate&apos;s Email Address</FormLabel>
                <FormControl>
                  <Input type='email' placeholder='johndoe@gmail.com' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='confirmEmail'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm Delegate&apos;s Email Address</FormLabel>
                <FormControl>
                  <Input type='email' placeholder='johndoe@gmail.com' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='phoneNumber'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Delegate&apos;s Phone Number</FormLabel>
                <FormControl>
                  <PhoneInput
                    placeholder='555-1274-348'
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
            name='relationship'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Relationship with Delegate</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger className='w-full'>
                      <SelectValue placeholder='Select Relationship' />
                    </SelectTrigger>
                    <SelectContent>
                      {relationshipOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {error && <AlertMessage message={error} variant='destructive' />}

          <div className='grid grid-cols-2 gap-2'>
            <Button type='button' variant='outline' onClick={() => onClose()}>
              Cancel
            </Button>
            <LoadingButton type='submit' disabled={!isFormValid} isLoading={isSubmitting}>
              Continue To Access Level
            </LoadingButton>
          </div>
        </form>
      </Form>
    </>
  );
};

export default Info;
