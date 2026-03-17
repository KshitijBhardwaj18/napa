'use client';

import React from 'react';
import { CustomTabs } from '../common/CustomTabs';
import AccountSettings from './AccountSettings';
import SecuritySettings from './SecuritySettings';
import { ScrollText, Shield, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { UserRoleEnum } from '@repo/shared-types/enums';
import ActivityLogsTab from './ActivityLogsTab';

const SettingsComponent = () => {
  const auth = useAuth();
  const isDelegate = auth.role === UserRoleEnum.DELEGATE;

  return (
    <div className='p-4'>
      <CustomTabs
        tabsListClassName='sticky top-0 bg-background z-50'
        defaultValue='account-settings'
        tabs={[
          {
            label: 'Account Settings',
            value: 'account-settings',
            icon: User,
            content: <AccountSettings />,
          },
          {
            label: 'Security Settings',
            value: 'security-settings',
            icon: Shield,
            content: <SecuritySettings />,
          },
          ...(!isDelegate
            ? [
                {
                  label: 'Activity Logs',
                  value: 'activity-logs',
                  icon: ScrollText,
                  content: <ActivityLogsTab />,
                },
              ]
            : []),
        ]}
      />
    </div>
  );
};

export default SettingsComponent;
