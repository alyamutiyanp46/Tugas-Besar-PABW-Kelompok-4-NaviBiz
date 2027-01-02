#!/usr/bin/env node
/**
 * Migrasi akun konsumen lama ke Supabase Auth.
 *
 * Yang dilakukan:
 * 1. Baca semua baris konsumen.users yang belum punya auth_user_id.
 * 2. Jika email sudah ada di Supabase Authentication -> tautkan auth_user_id.
 * 3. Jika belum ada -> buat akun Supabase Auth (email_confirm=true) dengan
 *    password sementara dari env AUTH_MIGRATION_TEMP_PASSWORD, lalu tautkan.
 *
 * Hash bcrypt lama tidak bisa dipindah. Setelah migrasi, minta pengguna
 * mengganti password / reset lewat Supabase.
 *
 * Pemakaian:
 *   cd ~/Desktop/NaviBiz/Konsumen/backend
 *   npm run auth:migrate -- --dry-run
 *   AUTH_MIGRATION_TEMP_PASSWORD="PasswordSementara123" npm run auth:migrate
 *
 * Butuh di .env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_DB_URL
 * (opsional: DB_SCHEMA default "konsumen", DB_SSL default true).
 */
import fs from 'node:fs';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';

try {
  if (fs.existsSync('.env')) process.loadEnvFile('.env');
} catch {
  // .env opsional bila variabel sudah diekspor di shell.
}

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');

function toBool(value, fallback) {
  if (value === undefined || value.trim() === '') return fallback;
  return ['true', '1', 'yes', 'on'].includes(value.trim().toLowerCase());
}

const url = (process.env.SUPABASE_URL ?? '').trim();
const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
const dbUrl = (process.env.SUPABASE_DB_URL ?? process.env.DATABASE_URL ?? '').trim();
const schema = (process.env.DB_SCHEMA ?? 'konsumen').trim();
const tempPassword = (process.env.AUTH_MIGRATION_TEMP_PASSWORD ?? '').trim();

if (!url || !serviceKey) {
  console.error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di .env.');
  process.exit(1);
}
if (!dbUrl) {
  console.error('SUPABASE_DB_URL (atau DATABASE_URL) wajib diisi di .env.');
  process.exit(1);
}
if (!/^[a-z_][a-z0-9_]*$/.test(schema)) {
  console.error('DB_SCHEMA tidak valid.');
  process.exit(1);
}
if (!dryRun && tempPassword.length < 8) {
  console.error(
    'Isi AUTH_MIGRATION_TEMP_PASSWORD (minimal 8 karakter) untuk membuat akun Supabase Auth baru.\n' +
      'Atau jalankan dengan --dry-run untuk melihat daftar akun yang perlu dimigrasi.',
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const sslEnabled = toBool(process.env.DB_SSL, true);
const pool = new pg.Client({
  connectionString: dbUrl,
  ssl: sslEnabled ? { rejectUnauthorized: toBool(process.env.DB_SSL_REJECT_UNAUTHORIZED, false) } : false,
});

async function listAuthUsersByEmail() {
  const map = new Map();
  let page = 1;
  const perPage = 1000;
  for (;;) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw new Error(`Gagal membaca daftar user Supabase Auth: ${error.message}`);
    const users = data?.users ?? [];
    for (const user of users) {
      if (user.email) map.set(user.email.trim().toLowerCase(), user.id);
    }
    if (users.length < perPage) break;
    page += 1;
  }
  return map;
}

async function main() {
  await pool.connect();
  const authByEmail = await listAuthUsersByEmail();
  const { rows } = await pool.query(
    `select id, name, email, phone, role, auth_user_id
       from "${schema}"."users"
      where auth_user_id is null
      order by "createdAt"`,
  );

  console.log(`Akun lokal belum terhubung : ${rows.length}`);
  if (dryRun) console.log('Mode --dry-run: tidak ada perubahan yang disimpan.');

  let linked = 0;
  let created = 0;
  let failed = 0;

  for (const row of rows) {
    const email = String(row.email ?? '').trim().toLowerCase();
    if (!email) {
      failed += 1;
      console.log(`- LEWATI id=${row.id}: email kosong`);
      continue;
    }

    let authId = authByEmail.get(email);

    if (!authId) {
      if (dryRun) {
        console.log(`- AKAN DIBUAT: ${email} (${row.role})`);
        created += 1;
        continue;
      }
      const phone = String(row.phone ?? '').trim();
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          name: row.name ?? email.split('@')[0],
          phone: phone.startsWith('+') ? phone : phone ? `+62${phone}` : undefined,
          role: 'konsumen',
          portal: 'konsumen',
        },
      });
      if (error || !data?.user) {
        failed += 1;
        console.log(`- GAGAL buat auth user ${email}: ${error?.message ?? 'unknown error'}`);
        continue;
      }
      authId = data.user.id;
      authByEmail.set(email, authId);

      const { error: updateError } = await pool.query(
        `update "${schema}"."users" set auth_user_id = $1 where id = $2`,
        [authId, row.id],
      );
      if (updateError) {
        failed += 1;
        console.log(`- GAGAL tautkan ${email}: ${updateError.message}`);
        continue;
      }
      created += 1;
      console.log(`- DIBUAT & DITAUTKAN: ${email}`);
      continue;
    }

    if (dryRun) {
      console.log(`- AKAN DITAUTKAN: ${email} -> ${authId}`);
      linked += 1;
      continue;
    }

    const { error: updateError } = await pool.query(
      `update "${schema}"."users" set auth_user_id = $1 where id = $2`,
      [authId, row.id],
    );
    if (updateError) {
      failed += 1;
      console.log(`- GAGAL tautkan ${email}: ${updateError.message}`);
      continue;
    }
    linked += 1;
    console.log(`- DITAUTKAN: ${email}`);
  }

  console.log('');
  console.log(`Selesai. Ditautkan: ${linked}, dibuat baru: ${created}, gagal: ${failed}.`);
  if (!dryRun && created > 0) {
    console.log(
      'Akun baru memakai password sementara AUTH_MIGRATION_TEMP_PASSWORD. ' +
        'Minta pengguna login lalu ganti password / reset lewat Supabase.',
    );
  }
  console.log('Trigger public.users akan menyinkronkan akun yang sudah punya auth_user_id.');
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end().catch(() => undefined);
  });
