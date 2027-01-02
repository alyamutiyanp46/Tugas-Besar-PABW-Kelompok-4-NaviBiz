import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  readonly admin: SupabaseClient | null;
  readonly anon: SupabaseClient | null;
  readonly enabled: boolean;

  constructor(config: ConfigService) {
    const url = config.get<string>('SUPABASE_URL');
    const serviceKey = config.get<string>('SUPABASE_SERVICE_ROLE_KEY');
    const anonKey = config.get<string>('SUPABASE_ANON_KEY');

    const forceLocal = config.get<string>('AUTH_MODE') === 'local';

    if (!forceLocal && url && serviceKey && anonKey) {
      this.enabled = true;
      this.admin = createClient(url, serviceKey, { auth: { persistSession: false } });
      this.anon = createClient(url, anonKey, { auth: { persistSession: false } });
    } else {
      // Mode lokal: tanpa Supabase, auth memakai token HMAC lokal.
      this.enabled = false;
      this.admin = null;
      this.anon = null;
    }
  }
}
