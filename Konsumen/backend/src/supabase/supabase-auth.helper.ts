import type { SupabaseClient } from '@supabase/supabase-js';
import type { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity.js';

/**
 * Validasi access token Supabase lalu petakan ke id user lokal (konsumen.users).
 * Mengembalikan null bila token tidak valid atau akun lokal tidak ditemukan.
 */
export async function resolveSupabaseUserId(
  admin: SupabaseClient,
  dataSource: DataSource,
  token: string,
): Promise<string | null> {
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) return null;

  const repo = dataSource.getRepository(User);
  let user = await repo.findOne({ where: { authUserId: data.user.id } });

  if (!user && data.user.email) {
    const email = data.user.email.trim().toLowerCase();
    user = await repo.findOne({ where: { email } });
    if (user && !user.authUserId) {
      user.authUserId = data.user.id;
      user = await repo.save(user);
    }
  }

  return user?.id ?? null;
}
