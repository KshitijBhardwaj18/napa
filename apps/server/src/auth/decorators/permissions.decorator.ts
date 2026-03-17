import { SetMetadata } from '@nestjs/common';
import { DelegatePermissionLevel, UserRole } from '@repo/db';

export const PERMISSIONS_KEY = 'permissions';

export interface PermissionRequirement {
  role?: UserRole;
  minPermissionLevel?: DelegatePermissionLevel;
}

export const RequirePermissions = (requirement: PermissionRequirement) => SetMetadata(PERMISSIONS_KEY, requirement);
