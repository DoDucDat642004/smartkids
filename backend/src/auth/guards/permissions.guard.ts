import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from 'src/users/entities/user.entity';
import { Role } from 'src/roles/entities/role.entity';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Role.name) private roleModel: Model<Role>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user) return false;

    const dbUser = await this.userModel.findById(user._id);
    if (!dbUser || !dbUser.role) {
      throw new ForbiddenException(
        'Tài khoản lỗi hoặc chưa được cấp vai trò.',
      );
    }

    const rawRole = String(dbUser.role).trim();
    if (
      rawRole.toUpperCase() === 'ADMIN' ||
      rawRole.toUpperCase() === 'SUPER_ADMIN'
    ) {
      return true;
    }

    const userRole = Types.ObjectId.isValid(rawRole)
      ? await this.roleModel.findById(rawRole)
      : await this.roleModel.findOne({ name: rawRole });

    if (!userRole) {
      throw new ForbiddenException(
        'Bạn không có quyền thực hiện hành động này (Missing Role).',
      );
    }

    if (userRole.isSystem && userRole.name === 'Super Admin') {
      return true;
    }

    const permissions = Array.isArray(userRole.permissions)
      ? userRole.permissions
      : [];
    const hasPermission = requiredPermissions.some((perm) =>
      permissions.includes(perm),
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        'Bạn không có quyền thực hiện hành động này (Missing Permissions).',
      );
    }

    return true;
  }
}
