import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import type { Role } from '../types.js';
import { UsersService } from '../../users/users.service.js';

interface RequestWithAuth {
  userId?: string;
}

/** Guard role: harus dipasang setelah AuthGuard (yang mengisi request.userId). */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const request = context.switchToHttp().getRequest<RequestWithAuth>();
    if (!request.userId) {
      throw new UnauthorizedException('Sesi tidak ditemukan. Silakan masuk kembali.');
    }

    const user = await this.usersService.findById(request.userId);
    if (!required.includes(user.role)) {
      throw new ForbiddenException('Akses ditolak untuk role ini.');
    }
    return true;
  }
}
