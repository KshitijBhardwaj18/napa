import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@repo/ui/components/input';
import { Label } from '@repo/ui/components/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { Combobox } from '@repo/ui/components/combobox';
import { UseFormReturn } from 'react-hook-form';
import { UserProfileUpdateInput, UserType } from '@repo/shared-types/types';
import { US_STATES } from '@repo/shared-types/constants';
import { UserRoleEnum } from '@repo/shared-types/enums';
import { DatePicker } from '@/components/common/DatePicker';
import RequiredStar from '@/components/general/RequiredStar';
import { Separator } from '@repo/ui/components/separator';
import { Card } from '@repo/ui/components/card';
import { PhoneInput } from '@repo/ui/components/phone-input';

interface AccountUserInfoSectionProps {
  isEditing: boolean;
  form?: UseFormReturn<UserProfileUpdateInput>;
  userData: UserType;
}

export const AccountUserInfoSection: React.FC<AccountUserInfoSectionProps> = ({ isEditing, form, userData }) => {
  const { role } = useAuth();
  const isDelegate = role === UserRoleEnum.DELEGATE;
  const stateLabel =
    US_STATES.find((s) => s.value === userData.userProfile?.state)?.label || userData.userProfile?.state;
  const addressParts = [
    userData.userProfile?.street,
    userData.userProfile?.city,
    stateLabel,
    userData.userProfile?.zipCode,
  ].filter(Boolean);
  const addressDisplay = addressParts.length > 0 ? addressParts.join(', ') : '-';

  return (
    <div className='space-y-2'>
      <h3 className='text-primary text-sm font-semibold'>Account User Info:</h3>
      <Card className='shadow-none px-4'>
        {/* View mode */}
        {!isEditing && (
          <div className={isDelegate ? 'grid gap-4 grid-cols-4' : 'grid gap-4 grid-cols-3'}>
            {isDelegate && (
              <div className='space-y-2'>
                <Label className='text-primary'>Name</Label>
                <div className='text-sm'>
                  {userData.firstName} {userData.lastName}
                </div>
              </div>
            )}
            <div className='space-y-2'>
              <Label className='text-primary'>Email</Label>
              <div className='text-sm'>{userData.email}</div>
            </div>
            <div className='space-y-2'>
              <Label className='text-primary'>Mobile Phone Number</Label>
              <div className='text-sm'>{userData.phoneNumber || '-'}</div>
            </div>
            <div className='space-y-2'>
              <Label className='text-primary'>Address</Label>
              <div className='text-sm'>{addressDisplay}</div>
            </div>
          </div>
        )}

        {/* Edit mode */}
        {isEditing && form && (
          <Form {...form}>
            <div className='space-y-6'>
              {/* Row 1: First Name, Last Name, Email (disabled), Phone (disabled) */}
              <div className='grid gap-4 grid-cols-3 items-start'>
                <FormField
                  control={form.control}
                  name='firstName'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-primary'>First Name</FormLabel>
                      <FormControl>
                        <Input placeholder='First name' {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='lastName'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-primary'>Last Name</FormLabel>
                      <FormControl>
                        <Input placeholder='Last name' {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='email'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-primary'>Email</FormLabel>
                      <FormControl>
                        <Input {...field} disabled />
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
                      <FormLabel className='text-primary'>Phone Number</FormLabel>
                      <FormControl>
                        <PhoneInput placeholder='Phone number' {...field} disabled />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='dateOfBirth'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-primary'>
                        Date of Birth <RequiredStar />
                      </FormLabel>
                      <FormControl>
                        <DatePicker
                          value={field.value}
                          onChange={field.onChange}
                          placeholder='Select date of birth'
                          maxDate={new Date()}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              {/* Row 3: Address fields */}
              <div className='space-y-4'>
                <Label className='text-primary font-semibold'>Address:</Label>
                <div className='grid gap-4 grid-cols-3'>
                  <FormField
                    control={form.control}
                    name='street'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-primary'>Street</FormLabel>
                        <FormControl>
                          <Input placeholder='Street' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='city'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-primary'>
                          City <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <Input placeholder='City' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='state'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-primary'>
                          State <RequiredStar />
                        </FormLabel>
                        <FormControl>
                          <Combobox
                            options={[...US_STATES]}
                            value={field.value}
                            onValueChange={field.onChange}
                            placeholder='Select state...'
                            emptyText='No state found.'
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='zipCode'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-primary'>Zip Code</FormLabel>
                        <FormControl>
                          <Input placeholder='Zip Code' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>
          </Form>
        )}
      </Card>
    </div>
  );
};
