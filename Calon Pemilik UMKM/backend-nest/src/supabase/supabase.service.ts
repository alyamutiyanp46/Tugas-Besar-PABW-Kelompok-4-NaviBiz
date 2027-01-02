import { Global, Injectable, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private readonly adminClient: SupabaseClient<any, any, any>;
  private readonly publicClient: SupabaseClient<any, any, any>;

  constructor(private readonly config: ConfigService) {
    const url = this.config.get<string>('SUPABASE_URL') || '';
    const serviceKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY') || '';
    const anonKey = this.config.get<string>('SUPABASE_ANON_KEY') || serviceKey;

    if (!url || !serviceKey) {
      console.warn(
        '[SupabaseService] SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diisi di .env.',
      );
    }

    // Tabel calon berada di schema `calon` pada Supabase pusat (lihat supabase/02_calon.sql).
    // Auth tetap memakai schema auth bawaan Supabase.
    const schema = this.config.get<string>('SUPABASE_DB_SCHEMA') || 'calon';

    this.adminClient = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      db: { schema },
    });
    this.publicClient = createClient(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      db: { schema },
    });
  }

  /** Client admin (bypass RLS) untuk operasi server-side setelah JWT terverifikasi */
  get admin(): SupabaseClient<any, any, any> {
    return this.adminClient;
  }

  /** Client anon untuk login / verifikasi kredensial */
  get public(): SupabaseClient<any, any, any> {
    return this.publicClient;
  }
}

@Global()
@Module({
  providers: [SupabaseService],
  exports: [SupabaseService],
})
export class SupabaseModule {}
