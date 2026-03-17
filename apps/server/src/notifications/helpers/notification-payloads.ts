import { RiskLevel, Delegate, User } from '@repo/db';

export interface NotificationPayload {
  userId: string;
  [key: string]: any;
}

export interface AlertsSummaryPayload extends NotificationPayload {
  alerts: Partial<Record<RiskLevel, string[]>>;
}

export interface AccountUpdatePayload extends NotificationPayload {
  updateTitle: string;
  updateDetails: string;
}

export interface ReportReadyPayload extends NotificationPayload {
  reportMonth: string;
  reportYear: number;
  reportUrl?: string;
}

export interface PermissionChangePayload extends NotificationPayload {
  delegate: Delegate & {
    user: User;
    inviter: User;
  };
}
