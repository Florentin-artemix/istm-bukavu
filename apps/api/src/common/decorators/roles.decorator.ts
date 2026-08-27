import { SetMetadata } from '@nestjs/common';
import { RoleAdmin } from '@prisma/client';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: RoleAdmin[]) => SetMetadata(ROLES_KEY, roles);
