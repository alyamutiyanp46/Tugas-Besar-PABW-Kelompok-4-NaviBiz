import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private admin?: SupabaseClient<any, any, any>;
  private public?: SupabaseClient<any, any, any>;

  private config() {
    const url = process.env.SUPABASE_URL;
    const anon = process.env.SUPABASE_ANON_KEY;
    const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !anon || !service) {
      throw new ServiceUnavailableException('Supabase belum dikonfigurasi. Isi backend/.env dari Project Settings > API.');
    }
    return { url, anon, service };
  }

  // Tabel pemilik berada di schema `pemilik` pada Supabase pusat (lihat supabase/01_pemilik.sql).
  // Auth tetap memakai schema auth bawaan Supabase.
  private schema() {
    return process.env.SUPABASE_DB_SCHEMA || 'pemilik';
  }

  adminClient(): SupabaseClient<any, any, any> {
    if (!this.admin) {
      const { url, service } = this.config();
      this.admin = createClient(url, service, {
        auth: { autoRefreshToken: false, persistSession: false },
        db: { schema: this.schema() },
      });
    }
    return this.admin;
  }

  publicClient(): SupabaseClient<any, any, any> {
    if (!this.public) {
      const { url, anon } = this.config();
      this.public = createClient(url, anon, {
        auth: { autoRefreshToken: false, persistSession: false },
        db: { schema: this.schema() },
      });
    }
    return this.public;
  }

  async userFromToken(token: string) {
    const { data, error } = await this.adminClient().auth.getUser(token);
    if (error || !data.user) return null;
    const { data: profile, error: profileError } = await this.adminClient()
      .from('profiles').select('*').eq('id', data.user.id).maybeSingle();
    if (profileError) throw new ServiceUnavailableException('Gagal membaca profil pengguna.');
    return profile ? { ...profile, authUser: data.user } : null;
  }
}
