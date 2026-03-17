import React from 'react';
import { Badge } from '@repo/ui/components/badge';
import { Switch } from '@repo/ui/components/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Input } from '@repo/ui/components/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@repo/ui/components/form';
import { EnumBadge } from '../general/CustomBadge';
import type {
  DelegateType,
  AdminUpdateUserDetailsInput,
  AdminUpdateSecurityInput,
  AdminUpdatePreferencesInput,
} from '@repo/shared-types/types';
import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@repo/ui/components/button';
import { Pencil } from 'lucide-react';
import LoadingButton from '../general/LoadingButton';

type EditingCard = 'userDetails' | 'security' | 'preferences' | null;

interface DelegatePersonalDetailsProps {
  delegate: DelegateType;
  editingCard: EditingCard;
  onStartEdit: (card: EditingCard) => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  isPending: boolean;
  detailsForm: UseFormReturn<AdminUpdateUserDetailsInput>;
  securityForm: UseFormReturn<AdminUpdateSecurityInput>;
  preferencesForm: UseFormReturn<AdminUpdatePreferencesInput>;
}

const ViewField = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className='flex justify-between'>
    <span className='text-sm text-muted-foreground'>{label}</span>
    <span className='text-sm font-medium'>{value}</span>
  </div>
);

const GridViewField = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className='flex flex-col gap-1'>
    <span className='text-sm text-muted-foreground'>{label}</span>
    <span className='text-sm font-medium'>{value}</span>
  </div>
);

export default function DelegatePersonalDetails({
  delegate,
  editingCard,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  isPending,
  detailsForm,
  securityForm,
  preferencesForm,
}: DelegatePersonalDetailsProps) {
  const editButton = (card: EditingCard) =>
    editingCard === card ? (
      <div className='flex items-center gap-2'>
        <Button variant='ghost' size='sm' onClick={onCancelEdit} disabled={isPending}>
          Cancel
        </Button>
        <LoadingButton variant='default' size='sm' onClick={onSaveEdit} isLoading={isPending}>
          Save
        </LoadingButton>
      </div>
    ) : (
      <Button
        variant='ghost'
        size='icon'
        className='h-7 w-7'
        onClick={() => onStartEdit(card)}
        disabled={editingCard !== null}
      >
        <Pencil className='h-3.5 w-3.5' />
      </Button>
    );
  const delegateUser = delegate.user;

  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-2 gap-4'>
        {/* Card 1: Delegate Details — user table */}
        <Card className='h-full'>
          <CardHeader className='flex flex-row items-center justify-between'>
            <CardTitle className='text-xl'>Delegate Details</CardTitle>
            {editButton('userDetails')}
          </CardHeader>
          <CardContent>
            {editingCard === 'userDetails' ? (
              <Form {...detailsForm} key={delegate.id + 'details'}>
                <div className='grid grid-cols-2 gap-4'>
                  <FormField
                    control={detailsForm.control}
                    name='firstName'
                    render={({ field }) => (
                      <FormItem className='flex flex-col justify-end'>
                        <FormLabel className='text-sm text-muted-foreground'>First Name</FormLabel>
                        <FormControl>
                          <Input disabled={isPending} className='h-8 text-sm' {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={detailsForm.control}
                    name='lastName'
                    render={({ field }) => (
                      <FormItem className='flex flex-col justify-end'>
                        <FormLabel className='text-sm text-muted-foreground'>Last Name</FormLabel>
                        <FormControl>
                          <Input disabled={isPending} className='h-8 text-sm' {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={detailsForm.control}
                    name='email'
                    render={({ field }) => (
                      <FormItem className='flex flex-col justify-end'>
                        <FormLabel className='text-sm text-muted-foreground'>Email</FormLabel>
                        <FormControl>
                          <Input disabled={isPending} className='h-8 text-sm' {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={detailsForm.control}
                    name='phoneNumber'
                    render={({ field }) => (
                      <FormItem className='flex flex-col justify-end'>
                        <FormLabel className='text-sm text-muted-foreground'>Mobile Phone Number</FormLabel>
                        <FormControl>
                          <Input disabled={isPending} className='h-8 text-sm' {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </Form>
            ) : (
              <div className='grid grid-cols-2 gap-4'>
                <GridViewField label='First Name' value={delegateUser?.firstName || '—'} />
                <GridViewField label='Last Name' value={delegateUser?.lastName || '—'} />
                <GridViewField label='Email' value={delegateUser?.email || '—'} />
                <GridViewField label='Mobile Phone Number' value={delegateUser?.phoneNumber || '—'} />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Card 3 (now 2nd): Delegate Info — read-only */}
        <Card className='h-full'>
          <CardHeader>
            <CardTitle className='text-xl'>Delegate Info</CardTitle>
          </CardHeader>
          <CardContent className='space-y-2'>
            <ViewField label='Relationship' value={delegate.relationship} />
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>Permission</span>
              <EnumBadge value={delegate.permissionLevel} />
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>Status</span>
              <EnumBadge value={delegate.status} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className='grid grid-cols-2 gap-4'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between'>
            <CardTitle className='text-xl'>Security</CardTitle>
            {editButton('security')}
          </CardHeader>
          <CardContent className='space-y-2'>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>Role</span>
              <Badge variant='outline'>{delegateUser?.userAuth?.role || '—'}</Badge>
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>2FA Enabled</span>
              <Switch checked={!!delegateUser?.userAuth?.twoFactorEnabled} disabled className='scale-90' />
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>2FA Method</span>
              {editingCard === 'security' ? (
                <Form {...securityForm} key={delegate.id + 'security'}>
                  <FormField
                    control={securityForm.control}
                    name='twoFactorMethod'
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Select disabled={isPending} value={field.value || 'EMAIL'} onValueChange={field.onChange}>
                            <SelectTrigger className='h-8 w-36'>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value='EMAIL'>Email</SelectItem>
                              <SelectItem value='TEXT'>Text</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </Form>
              ) : (
                <Badge variant='outline'>{delegateUser?.userAuth?.twoFactorMethod || 'None'}</Badge>
              )}
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>Password Strength</span>
              <Badge variant='outline'>{delegateUser?.userAuth?.passwordStrength || '—'}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Notification Preferences — notificationPreferences table */}
        <Card>
          <CardHeader className='flex flex-row items-center justify-between'>
            <CardTitle className='text-xl'>Notification Preferences</CardTitle>
            {editButton('preferences')}
          </CardHeader>
          <CardContent className='space-y-2'>
            {editingCard === 'preferences' ? (
              <Form {...preferencesForm} key={delegate.id + 'preferences'}>
                <div className='space-y-2'>
                  <FormField
                    control={preferencesForm.control}
                    name='emailNotifications'
                    render={({ field }) => (
                      <FormItem className='flex items-center justify-between'>
                        <FormLabel className='text-sm text-muted-foreground'>Email Notifications</FormLabel>
                        <FormControl>
                          <Switch
                            checked={!!field.value}
                            onCheckedChange={field.onChange}
                            disabled={isPending}
                            className='scale-90'
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={preferencesForm.control}
                    name='textNotifications'
                    render={({ field }) => (
                      <FormItem className='flex items-center justify-between'>
                        <FormLabel className='text-sm text-muted-foreground'>
                          Text Notifications for Urgent Alerts
                        </FormLabel>
                        <FormControl>
                          <Switch
                            checked={!!field.value}
                            onCheckedChange={field.onChange}
                            disabled={isPending}
                            className='scale-90'
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={preferencesForm.control}
                    name='financialAlertNotifications'
                    render={({ field }) => (
                      <FormItem className='flex items-center justify-between'>
                        <FormLabel className='text-sm text-muted-foreground'>Financial Alerts</FormLabel>
                        <FormControl>
                          <Switch
                            checked={!!field.value}
                            onCheckedChange={field.onChange}
                            disabled={isPending}
                            className='scale-90'
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={preferencesForm.control}
                    name='monthlyReportNotifications'
                    render={({ field }) => (
                      <FormItem className='flex items-center justify-between'>
                        <FormLabel className='text-sm text-muted-foreground'>Monthly Reports</FormLabel>
                        <FormControl>
                          <Switch
                            checked={!!field.value}
                            onCheckedChange={field.onChange}
                            disabled={isPending}
                            className='scale-90'
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </Form>
            ) : (
              <>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>Email Notifications</span>
                  <Switch
                    checked={!!delegateUser?.notificationPreferences?.emailNotifications}
                    disabled
                    className='scale-90'
                  />
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>Text Notifications</span>
                  <Switch
                    checked={!!delegateUser?.notificationPreferences?.textNotifications}
                    disabled
                    className='scale-90'
                  />
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>Security Alerts</span>
                  <Switch
                    checked={!!delegateUser?.notificationPreferences?.financialAlertNotifications}
                    disabled
                    className='scale-90'
                  />
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>Monthly Reports</span>
                  <Switch
                    checked={!!delegateUser?.notificationPreferences?.monthlyReportNotifications}
                    disabled
                    className='scale-90'
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
