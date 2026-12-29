import { SetMetadata } from '@nestjs/common';
import type { Role } from '../types.js';

export const ROLES_KEY = 'roles';

/** Batasi handler hanya untuk role tertentu (dipakai bersama AuthGuard + RolesGuard). */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
