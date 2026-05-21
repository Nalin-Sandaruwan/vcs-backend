import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../user/entities/user.entity';

export const ROLES_KEY = 'roles';

/**
 * Custom decorator to attach metadata of allowed user roles to controllers or routes.
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
