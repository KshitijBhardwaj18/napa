import {
  NotificationPreferences,
  ProfileChangeHistory,
  User,
  UserProfile,
  UserMetadata,
  UserAuth,
  UserDeletionRequest,
} from '@repo/db';
import { z } from 'zod';
import {
  UserProfileUpdateSchema,
  AdminUpdateUserDetailsSchema,
  AdminUpdateSecuritySchema,
  AdminUpdatePreferencesSchema,
} from '../schemas';
import type { DelegateType } from './delegate.type';

export type UserType = User & {
  userProfile?: UserProfile | null;
  userMetadata?: UserMetadata | null;
  notificationPreferences?: NotificationPreferences | null;
  invitedDelegates?: DelegateType[];
  delegate?: DelegateType | null;
  userAuth?: UserAuth | null;
  userDeletionRequest?: UserDeletionRequest | null;
  _count?: { invitedDelegates: number; accounts: number };
};

export type UserProfileType = UserProfile & {
  user?: UserType | null;
};

export type ProfileChangeHistoryType = ProfileChangeHistory & {
  user?: UserType | null;
  activity: ActivityEntryType;
};

export type NotificationPreferencesType = NotificationPreferences & {
  user?: UserType | null;
};

export type UserMetadataType = UserMetadata & {
  user?: UserType | null;
};

export type UserProfileUpdateInput = z.infer<typeof UserProfileUpdateSchema>;

export interface ActivityEntryType {
  fieldsChanged: string[];
  location: string;
}

export type AdminUpdateUserDetailsInput = z.infer<typeof AdminUpdateUserDetailsSchema>;
export type AdminUpdateSecurityInput = z.infer<typeof AdminUpdateSecuritySchema>;
export type AdminUpdatePreferencesInput = z.infer<typeof AdminUpdatePreferencesSchema>;
