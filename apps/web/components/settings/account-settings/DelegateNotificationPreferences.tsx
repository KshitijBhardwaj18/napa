'use client';

import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@repo/ui/components/accordion';
import { Switch } from '@repo/ui/components/switch';
import { Label } from '@repo/ui/components/label';
import { Bell } from 'lucide-react';
import { useGetNotificationPreferences, useUpdateNotificationPreferences } from '@/queries/settings';
import { DataLoader } from '../../general/DataLoader';

export const DelegateNotificationPreferences: React.FC = () => {
  const { data: preferences, isLoading } = useGetNotificationPreferences();
  const { mutate: updatePreferences } = useUpdateNotificationPreferences();

  const handleToggle = (field: string, value: boolean) => {
    updatePreferences({ [field]: value });
  };

  return (
    <Accordion type='single' collapsible className='w-full bg-card'>
      <AccordionItem value='delegate-notification-preferences' className='border rounded-lg'>
        <AccordionTrigger className='px-4 hover:no-underline'>
          <div className='flex items-center gap-2 text-primary'>
            <Bell className='size-5' />
            <span className='text-base font-semibold'>Delegate-Specific Notifications</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className='px-4'>
          {isLoading ? (
            <DataLoader message='Loading delegate notification preferences...' />
          ) : (
            <div className='space-y-4'>
              <div className='bg-muted-foreground/10 p-3 rounded-lg'>
                <p className='text-sm text-foreground font-bold'>
                  Delegate-Specific Notifications: Get notifications when your permissions are changed
                </p>
              </div>
              <div className='grid grid-cols-3 gap-4'>
                <div className='flex items-center justify-between rounded-lg border bg-secondary/5 p-3'>
                  <Label htmlFor='permission-change-notifications' className='cursor-pointer text-sm text-foreground'>
                    Permission Changes
                  </Label>
                  <Switch
                    id='permission-change-notifications'
                    checked={preferences?.permissionChangeNotifications ?? true}
                    onCheckedChange={(checked) => handleToggle('permissionChangeNotifications', checked)}
                  />
                </div>
              </div>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
