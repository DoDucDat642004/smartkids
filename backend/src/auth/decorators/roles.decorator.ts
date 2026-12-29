import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'smartkids_roles';
export type AppRoleGroup = 'ADMIN' | 'STAFF' | 'TUTOR' | 'STUDENT' | 'PARENT';

export const Roles = (...roles: AppRoleGroup[]) =>
  SetMetadata(ROLES_KEY, roles);
