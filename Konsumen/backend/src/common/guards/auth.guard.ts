import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { resolveSupabaseUserId } from '../../supabase/supabase-auth.helper.js';
import { SupabaseService } from '../../supabase/supabase.service.js';

export interface JwtPayload {
  sub: string;
  email: string;
}

interface RequestWithAuth {
  headers?: Record<string, string | string[] | undefined>;
  userId?: string;
}

function extractBearerToken(request: RequestWithAuth): string | null {
  const header = request.headers?.authorization;
  if (typeof header !== 'string') return null;
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) return null;
  return token;
}

/** Guard wajib login: menolak request tanpa JWT yang valid. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly supabase: SupabaseService,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithAuth>();
    const token = extractBearerToken(request);
    if (!token) {
      throw new UnauthorizedException('Sesi tidak ditemukan. Silakan masuk kembali.');
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      request.userId = payload.sub;
      return true;
    } catch {
      // Bukan JWT lokal: coba validasi sebagai access token Supabase Auth.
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

/** Guard opsional: mengisi userId bila token valid, tetap meloloskan tamu. */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly supabase: SupabaseService,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithAuth>();
    const token = extractBearerToken(request);
    if (!token) return true;
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      request.userId = payload.sub;
      return true;
    } catch {
      if (this.supabase.enabled && this.supabase.admin) {
        const userId = await resolveSupabaseUserId(this.supabase.admin, this.dataSource, token);
        if (userId) request.userId = userId;
      }
      // Token tidak valid → perlakukan sebagai tamu.
    }
    return true;
  }
}
