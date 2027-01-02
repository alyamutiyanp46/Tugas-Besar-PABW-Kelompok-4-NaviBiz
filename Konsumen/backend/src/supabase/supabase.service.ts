import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Klien Supabase untuk backend Konsumen.
 *
 * Aktif bila SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, dan SUPABASE_ANON_KEY
 * terisi dan AUTH_MODE bukan "local". Bila tidak lengkap, backend tetap
 * berjalan dengan auth lokal (JWT + bcrypt) seperti sebelumnya.
 */
@Injectable()
export class SupabaseService {
  readonly admin: SupabaseClient | null;
  readonly anon: SupabaseClient | null;
  readonly enabled: boolean;

  constructor(config: ConfigService) {
    const url = config.get<string>('SUPABASE_URL')?.trim();
    const serviceKey = config.get<string>('SUPABASE_SERVICE_ROLE_KEY')?.trim();
    const anonKey = (
      config.get<string>('SUPABASE_ANON_KEY') ??
      config.get<string>('SUPABASE_PUBLISHABLE_KEY') ??
      ''
    ).trim();
    const forceLocal = config.get<string>('AUTH_MODE')?.trim().toLowerCase() === 'local';

    if (!forceLocal && url && serviceKey && anonKey) {
      this.enabled = true;
      this.admin = createClient(url, serviceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      this.anon = createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    } else {
      this.enabled = false;
      this.admin = null;
      this.anon = null;
    }
  }
}
