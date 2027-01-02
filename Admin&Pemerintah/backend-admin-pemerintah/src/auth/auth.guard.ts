import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { StaffRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import { verifyLocalToken } from './local-token.js';
import { ROLES_KEY } from './roles.decorator.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const header: string | undefined = request.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    if (!token) throw new UnauthorizedException('Token tidak ditemukan.');

    if (this.supabase.enabled && this.supabase.admin) {
      const { data, error } = await this.supabase.admin.auth.getUser(token);
      if (error || !data.user) throw new UnauthorizedException('Token tidak valid atau kedaluwarsa.');

      request.authUser = { id: data.user.id, email: data.user.email };
      request.profile = await this.prisma.profile.findUnique({ where: { id: data.user.id } });
    } else {
      const secret = this.config.get<string>('LOCAL_JWT_SECRET') ?? 'navibiz-local-dev-secret';
      const payload = verifyLocalToken(token, secret);
      if (!payload) throw new UnauthorizedException('Token tidak valid atau kedaluwarsa.');

      request.authUser = { id: payload.sub, email: payload.email };
      request.profile = await this.prisma.profile.findUnique({ where: { id: payload.sub } });
    }

    if (!request.profile && request.authUser.email) {
      request.owner = await this.prisma.user.findUnique({ where: { email: request.authUser.email } });
    }

    const roles = this.reflector.getAllAndOverride<StaffRole[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (roles?.length && (!request.profile || !roles.includes(request.profile.role))) {
      throw new ForbiddenException('Anda tidak punya akses ke fitur ini.');
    }
    return true;
  }
}
