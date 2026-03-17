import { DelegatePermissionLevel, UserRole } from '@repo/db';

export interface RequestUser {
  id: string;
  email: string;
  name: string;
}

export interface RequestAuthContext {
  actor: RequestUser;
  ownerUserId: string;
  role: UserRole;
  permissionLevel?: DelegatePermissionLevel;
}
