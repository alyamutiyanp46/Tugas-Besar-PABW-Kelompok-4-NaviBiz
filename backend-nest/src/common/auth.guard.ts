import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private readonly supabase: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const header: string = req.headers?.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

    if (!token) {
      throw new UnauthorizedException('Token autentikasi tidak ditemukan.');
    }

    const { data, error } = await this.supabase.admin.auth.getUser(token);
    if (error || !data?.user) {
      throw new UnauthorizedException('Sesi tidak valid atau sudah kedaluwarsa.');
    }

    let { data: profile } = await this.supabase.admin
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .maybeSingle();

    // Auto-create profile if user exists in auth.users but not yet in public.profiles
    if (!profile && data.user.email) {
      const fallbackName =
        data.user.user_metadata?.name || data.user.email.split('@')[0] || 'Pengguna';
      const fallbackRole = data.user.user_metadata?.role || 'calon_pemilik';
      const { data: created } = await this.supabase.admin
        .from('profiles')
        .upsert(
          {
            id: data.user.id,
            name: fallbackName,
            email: data.user.email,
            phone: data.user.user_metadata?.phone || '',
            role: fallbackRole,
            is_verified: true,
          },
          { onConflict: 'id' },
        )
        .select('role')
        .maybeSingle();
      profile = created;
    }

    req.user = {
      id: data.user.id,
      email: data.user.email || '',
      role: profile?.role || 'calon_pemilik',
    } as AuthUser;
    req.accessToken = token;
    return true;
  }
}

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthUser => {
  const req = ctx.switchToHttp().getRequest();
  return req.user;
});

/** Guard opsional (untuk endpoint publik seperti list forum agar isLiked/isBookmarked tetap akurat) */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly supabase: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const header: string = req.headers?.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) return true;

    const { data } = await this.supabase.admin.auth.getUser(token);
    if (data?.user) {
      const { data: profile } = await this.supabase.admin
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();
      req.user = {
        id: data.user.id,
        email: data.user.email || '',
        role: profile?.role || 'calon_pemilik',
      } as AuthUser;
    }
    return true;
  }
}
