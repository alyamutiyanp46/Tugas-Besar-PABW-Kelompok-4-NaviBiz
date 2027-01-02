import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import type { JwtPayload } from '../common/guards/auth.guard.js';
import { resolveSupabaseUserId } from '../supabase/supabase-auth.helper.js';
import { SupabaseService } from '../supabase/supabase.service.js';

interface SseRequest {
  headers?: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
  userId?: string;
}

/**
 * Auth khusus SSE: EventSource tidak bisa mengirim header Authorization,
 * jadi token boleh dikirim lewat query `?token=...` atau header Bearer.
 */
@Injectable()
export class SseAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly supabase: SupabaseService,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<SseRequest>();
    const header = request.headers?.authorization;
    let token: string | null = null;

    if (typeof header === 'string') {
      const [scheme, value] = header.split(' ');
      if (scheme?.toLowerCase() === 'bearer' && value) token = value;
    }
    if (!token) {
      const queryToken = request.query?.token;
      if (typeof queryToken === 'string' && queryToken) token = queryToken;
    }

    if (!token) {
      throw new UnauthorizedException('Sesi tidak ditemukan. Silakan masuk kembali.');
    }
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      request.userId = payload.sub;
      return true;
    } catch {
      if (this.supabase.enabled && this.supabase.admin) {
        const userId = await resolveSupabaseUserId(this.supabase.admin, this.dataSource, token);
        if (userId) {
          request.userId = userId;
          return true;
        }
      }
      throw new UnauthorizedException(
        'Sesi tidak valid atau sudah kedaluwarsa. Silakan masuk kembali.',
      );
    }
  }
}
