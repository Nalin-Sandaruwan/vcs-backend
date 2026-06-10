import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/**
 * Restrict route access to users with one of the given roles.
 * Use: 'VCS_Admin' | 'Company_Admin'
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
