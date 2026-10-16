import { SetMetadata } from '@nestjs/common';
import type { UserRole } from '@website-platform/types';

export const ROLES_KEY = 'roles';
/** Restrict a route to the listed roles (any one of them). No decorator = any authenticated user. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
