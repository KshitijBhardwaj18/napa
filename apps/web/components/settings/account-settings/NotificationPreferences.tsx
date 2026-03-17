'use client';

import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@repo/ui/components/accordion';
import { Switch } from '@repo/ui/components/switch';
import { Label } from '@repo/ui/components/label';
import { Bell } from 'lucide-react';
import { useGetNotificationPreferences, useUpdateNotificationPreferences } from '@/queries/settings';
import { DataLoader } from '../../general/DataLoader';
import { useAuth } from '@/contexts/AuthContext';
import { UserRoleEnum, DelegatePermissionLevelEnum } from '@repo/shared-types/enums';

export const NotificationPreferences: React.FC = () => {
  const { role, delegate } = useAuth();
  const { data: preferences, isLoading } = useGetNotificationPreferences();
  const { mutate: updatePreferences } = useUpdateNotificationPreferences();

  const isLimitedView =
    role === UserRoleEnum.DELEGATE && delegate?.permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW;
  const isDelegate = role === UserRoleEnum.DELEGATE;

  const emailOn = preferences?.emailNotifications ?? false;
  const textOn = preferences?.textNotifications ?? false;

  const handleToggle = (field: string, value: boolean) => {
    updatePreferences({ [field]: value });
  };

  return (
    <Accordion type='single' collapsible className='w-full bg-card'>
      <AccordionItem value='notification-preferences' className='border rounded-lg'>
        <AccordionTrigger className='px-4 hover:no-underline'>
          <div className='flex items-center gap-2 text-primary'>
            <Bell className='size-5' />
            <span className='text-base font-semibold'>Notification Preferences</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className='px-4'>
          {isLoading ? (
            <DataLoader message='Loading notification preferences...' />
          ) : (
            <div className='space-y-4'>
              {isDelegate && (
                <div className='bg-muted-foreground/10 p-3 rounded-lg'>
                  <p className='text-sm text-foreground font-bold'>
                    Delegate Notifications: Configure how you want to receive notifications about account activity and
                    updates.
                  </p>
                </div>
              )}
              <div className='space-y-2'>
                <h4 className='text-sm font-semibold text-primary'>Notification Channels:</h4>
                <div className='grid grid-cols-3 gap-4'>
                  <div className='flex items-center justify-between rounded-lg border bg-secondary/5 p-3'>
                    <Label htmlFor='email-notifications' className='cursor-pointer text-sm text-foreground'>
                      Email Notifications
                    </Label>
                    <Switch
                      id='email-notifications'
                      checked={emailOn}
                      onCheckedChange={(checked) => handleToggle('emailNotifications', checked)}
                    />
                  </div>
                  <div className='flex items-center justify-between rounded-lg border bg-secondary/5 p-3'>
                    <Label htmlFor='text-notifications' className='cursor-pointer text-sm text-foreground'>
                      Text Notifications for Urgent Alerts
                    </Label>
                    <Switch
                      id='text-notifications'
                      checked={textOn}
                      onCheckedChange={(checked) => handleToggle('textNotifications', checked)}
                    />
                  </div>
                </div>
              </div>

              {!isLimitedView && (
                <div className='space-y-2'>
                  <h4 className='text-sm font-semibold text-primary'>Notification Types:</h4>
                  <div className='grid grid-cols-3 gap-4'>
                    <div className='flex items-center justify-between rounded-lg border bg-secondary/5 p-3'>
                      <Label htmlFor='account-update-notifications' className='cursor-pointer text-sm text-foreground'>
                        Account Update Notifications
                      </Label>
                      <Switch
                        id='account-update-notifications'
                        checked={preferences?.accountUpdateNotifications ?? false}
                        disabled={!emailOn}
                        onCheckedChange={(checked) => handleToggle('accountUpdateNotifications', checked)}
                      />
                    </div>
                    <div className='flex items-center justify-between rounded-lg border bg-secondary/5 p-3'>
                      <Label htmlFor='financial-alert-notifications' className='cursor-pointer text-sm text-foreground'>
                        Financial Alerts Notifications
                      </Label>
                      <Switch
                        id='financial-alert-notifications'
                        checked={preferences?.financialAlertNotifications ?? false}
                        disabled={!emailOn && !textOn}
                        onCheckedChange={(checked) => handleToggle('financialAlertNotifications', checked)}
                      />
                    </div>
                    <div className='flex items-center justify-between rounded-lg border bg-secondary/5 p-3'>
                      <Label htmlFor='monthly-report-notifications' className='cursor-pointer text-sm text-foreground'>
                        Monthly Report Notifications
                      </Label>
                      <Switch
                        id='monthly-report-notifications'
                        checked={preferences?.monthlyReportNotifications ?? false}
                        disabled={!emailOn}
                        onCheckedChange={(checked) => handleToggle('monthlyReportNotifications', checked)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
