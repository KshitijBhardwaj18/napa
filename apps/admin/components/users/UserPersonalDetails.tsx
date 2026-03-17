import React from 'react';
import { Badge } from '@repo/ui/components/badge';
import { Switch } from '@repo/ui/components/switch';
import { Button } from '@repo/ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Input } from '@repo/ui/components/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@repo/ui/components/form';
import { Pencil } from 'lucide-react';
import { format } from 'date-fns';
import LoadingButton from '../general/LoadingButton';
import type {
  UserType,
  AdminUpdateUserDetailsInput,
  AdminUpdateSecurityInput,
  AdminUpdatePreferencesInput,
} from '@repo/shared-types/types';
import type { UseFormReturn } from 'react-hook-form';
import { EnumBadge } from '../general/CustomBadge';

type EditingCard = 'userDetails' | 'security' | 'preferences' | null;

interface UserPersonalDetailsProps {
  user: UserType;
  editingCard: EditingCard;
  onStartEdit: (card: EditingCard) => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  isPending: boolean;
  detailsForm: UseFormReturn<AdminUpdateUserDetailsInput>;
  securityForm: UseFormReturn<AdminUpdateSecurityInput>;
  preferencesForm: UseFormReturn<AdminUpdatePreferencesInput>;
}

const GridViewField = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className='flex flex-col gap-1'>
    <span className='text-sm text-muted-foreground'>{label}</span>
    <span className='text-sm font-medium'>{value}</span>
  </div>
);

export default function UserPersonalDetails({
  user,
  editingCard,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  isPending,
  detailsForm,
  securityForm,
  preferencesForm,
}: UserPersonalDetailsProps) {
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

  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-2 gap-4'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between'>
            <CardTitle className='text-xl'>User Details</CardTitle>
            {editButton('userDetails')}
          </CardHeader>
          <CardContent className='space-y-4'>
            {editingCard === 'userDetails' ? (
              <Form {...detailsForm} key={user.id + 'details'}>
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
                <GridViewField label='First Name' value={user.firstName || '—'} />
                <GridViewField label='Last Name' value={user.lastName || '—'} />
                <GridViewField label='Email' value={user.email || '—'} />
                <GridViewField label='Mobile Phone Number' value={user.phoneNumber || '—'} />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className='text-xl'>Metadata</CardTitle>
          </CardHeader>
          <CardContent className='space-y-2'>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>Show Balance</span>
              <EnumBadge value={user.userMetadata?.showBalance !== false ? 'ENABLED' : 'DISABLED'} />
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>AI Terms Accepted</span>
              <EnumBadge value={user.userMetadata?.hasAcceptedAITerms ? 'ACCEPTED' : 'NOT_ACCEPTED'} />
            </div>
            <div className='flex justify-between'>
              <span className='text-sm text-muted-foreground'>AI Terms Accepted On</span>
              <span className='text-sm font-medium'>
                {user.userMetadata?.aiTermsAcceptedAt
                  ? format(new Date(user.userMetadata.aiTermsAcceptedAt), 'MMM d, yyyy h:mm a')
                  : '—'}
              </span>
            </div>
            <div className='flex justify-between'>
              <span className='text-sm text-muted-foreground'>Documents Accepted On</span>
              <span className='text-sm font-medium'>
                {user.userMetadata?.documentsAcceptedAt
                  ? format(new Date(user.userMetadata.documentsAcceptedAt), 'MMM d, yyyy h:mm a')
                  : '—'}
              </span>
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
              <Badge variant='outline'>{user.userAuth?.role || '—'}</Badge>
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>2FA Enabled</span>
              <Switch checked={!!user.userAuth?.twoFactorEnabled} disabled className='scale-90' />
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>2FA Method</span>
              {editingCard === 'security' ? (
                <Form {...securityForm} key={user.id + 'security'}>
                  <FormField
                    control={securityForm.control}
                    name='twoFactorMethod'
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Select
                            value={field.value || 'none'}
                            onValueChange={(val) => field.onChange(val === 'none' ? null : val)}
                            disabled={isPending}
                          >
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
                <Badge variant='outline'>{user.userAuth?.twoFactorMethod || 'None'}</Badge>
              )}
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-muted-foreground'>Password Strength</span>
              <Badge variant='outline'>{user.userAuth?.passwordStrength || '—'}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between'>
            <CardTitle className='text-xl'>Notification Preferences</CardTitle>
            {editButton('preferences')}
          </CardHeader>
          <CardContent className='space-y-2'>
            {editingCard === 'preferences' ? (
              <Form {...preferencesForm} key={user.id + 'preferences'}>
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
                  <Switch checked={!!user.notificationPreferences?.emailNotifications} disabled className='scale-90' />
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>Text Notifications for Urgent Alerts</span>
                  <Switch checked={!!user.notificationPreferences?.textNotifications} disabled className='scale-90' />
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>Financial Alerts</span>
                  <Switch
                    checked={!!user.notificationPreferences?.financialAlertNotifications}
                    disabled
                    className='scale-90'
                  />
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-muted-foreground'>Monthly Reports</span>
                  <Switch
                    checked={!!user.notificationPreferences?.monthlyReportNotifications}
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
