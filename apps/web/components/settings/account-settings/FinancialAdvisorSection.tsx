import React from 'react';
import { Input } from '@repo/ui/components/input';
import { Label } from '@repo/ui/components/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { UseFormReturn } from 'react-hook-form';
import { UserProfileUpdateInput, UserType } from '@repo/shared-types/types';
import { Card } from '@repo/ui/components/card';
import { PhoneInput } from '@repo/ui/components/phone-input';

interface FinancialAdvisorSectionProps {
  isEditing: boolean;
  form?: UseFormReturn<UserProfileUpdateInput>;
  userData: UserType;
}

export const FinancialAdvisorSection: React.FC<FinancialAdvisorSectionProps> = ({ isEditing, form, userData }) => {
  return (
    <div className='space-y-2'>
      <h3 className='text-primary text-sm font-semibold'>Financial Advisor Contact Info:</h3>
      <Card className='shadow-none px-4'>
        {/* View mode */}
        {!isEditing && (
          <div className='grid gap-4 sm:grid-cols-3'>
            <div className='space-y-2'>
              <Label className='text-primary'>Name</Label>
              <div className='text-sm'>{userData.userProfile?.financialAdvisorName || '-'}</div>
            </div>
            <div className='space-y-2'>
              <Label className='text-primary'>Phone Number</Label>
              <div className='text-sm'>{userData.userProfile?.financialAdvisorPhone || '-'}</div>
            </div>
            <div className='space-y-2'>
              <Label className='text-primary'>Email</Label>
              <div className='text-sm'>{userData.userProfile?.financialAdvisorEmail || '-'}</div>
            </div>
          </div>
        )}

        {/* Edit mode */}
        {isEditing && form && (
          <Form {...form}>
            <div className='grid gap-4 grid-cols-3 items-start'>
              <FormField
                control={form.control}
                name='financialAdvisorName'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-primary'>Name</FormLabel>
                    <FormControl>
                      <Input placeholder='Enter name' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='financialAdvisorPhone'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-primary'>Phone Number</FormLabel>
                    <FormControl>
                      <PhoneInput placeholder='Enter phone number' defaultCountry='US' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='financialAdvisorEmail'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-primary'>Email</FormLabel>
                    <FormControl>
                      <Input type='email' placeholder='Enter email' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </Form>
        )}
      </Card>
    </div>
  );
};
