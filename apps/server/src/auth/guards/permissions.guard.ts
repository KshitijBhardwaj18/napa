import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY, PermissionRequirement } from '../decorators/permissions.decorator';
import { DelegatePermissionLevel, UserRole } from '@repo/db';
import { isPublicRoute } from 'src/common/helpers/is-public.helper';

const PermissionRank: Record<DelegatePermissionLevel, number> = {
  LIMITED_VIEW: 1,
  FULL_VIEW: 2,
  EDIT_ACCESS: 3,
};

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requirement = this.reflector.getAllAndOverride<PermissionRequirement>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublicRoute(this.reflector, context)) {
      return true;
    }

    // No restriction → allow
    if (!requirement) return true;

    const req = context.switchToHttp().getRequest();
    const auth = req.auth;

    if (!auth) {
      throw new ForbiddenException('Auth context missing');
    }

    /**
     * ✅ ROLE CHECK
     */
    if (requirement.role && auth.role !== requirement.role) {
      throw new ForbiddenException('Role not allowed');
    }

    /**
     * ✅ PRIMARY users bypass permission-level constraints
     */
    if (auth.role === UserRole.PRIMARY) {
      return true;
    }

    /**
     * ✅ DELEGATE permission level check (only if required)
     */
    if (requirement.minPermissionLevel) {
      const userLevelRank = PermissionRank[auth.permissionLevel!];
      const requiredRank = PermissionRank[requirement.minPermissionLevel];

      if (userLevelRank < requiredRank) {
        throw new ForbiddenException('Insufficient delegate permission level');
      }
    }

    return true;
  }
}
