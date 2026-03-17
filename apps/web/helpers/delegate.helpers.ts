import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';

export const delegateTooltipContent = {
  [DelegatePermissionLevelEnum.FULL_VIEW]:
    'Can see your balances, alerts, and account numbers but cannot make any changes or add new accounts.',
  [DelegatePermissionLevelEnum.EDIT_ACCESS]:
    'Can view and edit account details. Cannot add or remove accounts or delegates.',
  [DelegatePermissionLevelEnum.LIMITED_VIEW]:
    'Can only see where your accounts are held and who owns them. Cannot see balances or transactions',
};

export interface PermissionItem {
  label: string;
  tooltip?: string;
  enabled: boolean;
}

export interface PermissionCategory {
  label: string;
  icon: 'eye' | 'bell' | 'building';
  permissions: PermissionItem[];
}

export const delegatePermissions: Record<DelegatePermissionLevelEnum, PermissionCategory[]> = {
  [DelegatePermissionLevelEnum.LIMITED_VIEW]: [
    {
      label: 'Visibility',
      icon: 'eye',
      permissions: [
        {
          label: 'View Financial Institution Names',
          tooltip: 'See the names of banks and financial institutions linked to the account',
          enabled: true,
        },
        { label: 'View Ownership Info', tooltip: 'See who owns each account', enabled: true },
        { label: 'View Account Balances', tooltip: 'See the current balance of each account', enabled: false },
        {
          label: 'View Full Account Numbers',
          tooltip: 'See the full account numbers instead of masked versions',
          enabled: false,
        },
      ],
    },
    {
      label: 'Alerts & Transactions',
      icon: 'bell',
      permissions: [
        {
          label: 'View Financial Alerts',
          tooltip: 'See alerts about financial activity on the account',
          enabled: true,
        },
        {
          label: 'View Account Health Alerts',
          tooltip: 'See alerts about the overall health of the account',
          enabled: false,
        },
        { label: 'View Transactions', tooltip: 'See the full transaction history', enabled: false },
        { label: 'Resolve Financial Alerts', tooltip: 'Take action to resolve financial alerts', enabled: false },
      ],
    },
    {
      label: 'Account Management',
      icon: 'building',
      permissions: [
        { label: 'View Account Details', tooltip: 'View details of existing accounts', enabled: false },
        { label: 'Edit Account Details', tooltip: 'Modify existing account information', enabled: false },
        { label: 'Add/Delete Accounts', tooltip: 'Add new accounts or remove existing accounts', enabled: false },
        {
          label: 'View Delegate Information',
          tooltip: 'See information about other delegates on the account',
          enabled: false,
        },
        { label: 'Add, Edit or Remove Delegates', tooltip: 'Manage other delegates on the account', enabled: false },
        { label: 'AI Assistant', tooltip: 'Access the AI-powered assistant for account help', enabled: false },
      ],
    },
  ],
  [DelegatePermissionLevelEnum.FULL_VIEW]: [
    {
      label: 'Visibility',
      icon: 'eye',
      permissions: [
        {
          label: 'View Financial Institution Names',
          tooltip: 'See the names of banks and financial institutions linked to the account',
          enabled: true,
        },
        {
          label: 'View Beneficiaries & Ownership Info',
          tooltip: 'See beneficiaries and ownership details for each account',
          enabled: true,
        },
        { label: 'View Account Balances', tooltip: 'See the current balance of each account', enabled: true },
        {
          label: 'View Full Account Numbers',
          tooltip: 'See the full account numbers instead of masked versions',
          enabled: true,
        },
      ],
    },
    {
      label: 'Alerts & Transactions',
      icon: 'bell',
      permissions: [
        {
          label: 'View Financial Alerts',
          tooltip: 'See alerts about financial activity on the account',
          enabled: true,
        },
        {
          label: 'View Account Health Alerts',
          tooltip: 'See alerts about the overall health of the account',
          enabled: true,
        },
        { label: 'View Transactions', tooltip: 'See the full transaction history', enabled: true },
        { label: 'Resolve Financial Alerts', tooltip: 'Take action to resolve financial alerts', enabled: true },
      ],
    },
    {
      label: 'Account Management',
      icon: 'building',
      permissions: [
        { label: 'View Account Details', tooltip: 'View details of existing accounts', enabled: true },
        { label: 'Edit Account Details', tooltip: 'Modify existing account information', enabled: false },
        { label: 'Add/Delete Accounts', tooltip: 'Add new accounts or remove existing accounts', enabled: false },
        {
          label: 'View Delegate Information',
          tooltip: 'See information about other delegates on the account',
          enabled: true,
        },
        { label: 'Add, Edit or Remove Delegates', tooltip: 'Manage other delegates on the account', enabled: false },
        { label: 'AI Assistant', tooltip: 'Access the AI-powered assistant for account help', enabled: true },
      ],
    },
  ],
  [DelegatePermissionLevelEnum.EDIT_ACCESS]: [
    {
      label: 'Visibility',
      icon: 'eye',
      permissions: [
        {
          label: 'View Financial Institution Names',
          tooltip: 'See the names of banks and financial institutions linked to the account',
          enabled: true,
        },
        {
          label: 'View Beneficiaries & Ownership Info',
          tooltip: 'See beneficiaries and ownership details for each account',
          enabled: true,
        },
        { label: 'View Account Balances', tooltip: 'See the current balance of each account', enabled: true },
        {
          label: 'View Full Account Numbers',
          tooltip: 'See the full account numbers instead of masked versions',
          enabled: true,
        },
      ],
    },
    {
      label: 'Alerts & Transactions',
      icon: 'bell',
      permissions: [
        {
          label: 'View Financial Alerts',
          tooltip: 'See alerts about financial activity on the account',
          enabled: true,
        },
        {
          label: 'View Account Health Alerts',
          tooltip: 'See alerts about the overall health of the account',
          enabled: true,
        },
        { label: 'View Transactions', tooltip: 'See the full transaction history', enabled: true },
        { label: 'Resolve Financial Alerts', tooltip: 'Take action to resolve financial alerts', enabled: true },
      ],
    },
    {
      label: 'Account Management',
      icon: 'building',
      permissions: [
        { label: 'View Account Details', tooltip: 'View details of existing accounts', enabled: true },
        { label: 'Edit Account Details', tooltip: 'Modify existing account information', enabled: true },
        { label: 'Add/Delete Accounts', tooltip: 'Add new accounts or remove existing accounts', enabled: false },
        {
          label: 'View Delegate Information',
          tooltip: 'See information about other delegates on the account',
          enabled: true,
        },
        { label: 'Add, Edit or Remove Delegates', tooltip: 'Manage other delegates on the account', enabled: false },
        { label: 'AI Assistant', tooltip: 'Access the AI-powered assistant for account help', enabled: true },
      ],
    },
  ],
};
