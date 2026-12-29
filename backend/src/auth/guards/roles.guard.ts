import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AppRoleGroup, ROLES_KEY } from '../decorators/roles.decorator';

const OBJECT_ID_HEX_RE = /^[a-fA-F0-9]{24}$/;

export function classifyUserRole(rawRole: unknown): AppRoleGroup {
  if (rawRole && typeof rawRole === 'object') {
    const roleObj = rawRole as { name?: string; isSystem?: boolean };
    if (roleObj.isSystem || /admin/i.test(roleObj.name || '')) {
      return 'ADMIN';
    }
    return 'STAFF';
  }

  if (typeof rawRole === 'string') {
    const trimmed = rawRole.trim();
    const upper = trimmed.toUpperCase();
    if (
      upper === 'ADMIN' ||
      upper === 'SUPER_ADMIN' ||
      upper === 'SUPER ADMIN'
    ) {
      return 'ADMIN';
    }
    if (upper === 'TUTOR' || upper === 'TEACHER') {
      return 'TUTOR';
    }
    if (upper === 'PARENT') {
      return 'PARENT';
    }
    if (upper === 'STAFF' || OBJECT_ID_HEX_RE.test(trimmed)) {
      return 'STAFF';
    }
  }

  return 'STUDENT';
}

export function isAdminOrStaff(user?: { role?: unknown } | null): boolean {
  const group = classifyUserRole(user?.role);
  return group === 'ADMIN' || group === 'STAFF';
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<AppRoleGroup[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request?.user;
    if (!user) {
      throw new UnauthorizedException('Vui lòng đăng nhập');
    }

    const effectiveRole = classifyUserRole(user.role);
    if (effectiveRole === 'ADMIN') {
      return true;
    }

    if (!requiredRoles.includes(effectiveRole)) {
      throw new ForbiddenException(
        'Bạn không có quyền truy cập chức năng quản trị này',
      );
    }

    return true;
  }
}
