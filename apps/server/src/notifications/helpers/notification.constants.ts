import { NotificationPreferences } from '@repo/db';

export const NOTIFICATION_PREFERENCES = [
  'accountUpdateNotifications',
  'financialAlertNotifications',
  'monthlyReportNotifications',
  'permissionChangeNotifications',
] as const satisfies readonly (keyof NotificationPreferences)[];

export type NotificationPreferenceKey = (typeof NOTIFICATION_PREFERENCES)[number];
