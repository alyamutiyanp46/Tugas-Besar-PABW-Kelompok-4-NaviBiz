import { createRequire } from 'node:module';
import { DataType, newDb, type IMemoryDb } from 'pg-mem';

/**
 * Database Postgres in-memory untuk test/e2e tanpa koneksi ke Supabase.
 * pg-mem dipasang sebagai modul `pg` agar TypeORM PostgresDriver memakainya.
 */
export function createTestDatabase(): IMemoryDb {
  const db = newDb({ autoCreateForeignKeyIndices: true });
  db.public.registerFunction({
    name: 'quote_ident',
    args: [DataType.text],
    returns: DataType.text,
    implementation: (value: string) => value,
  });
  db.public.registerFunction({
    name: 'version',
    returns: DataType.text,
    implementation: () => 'PostgreSQL 15.0 (pg-mem)',
  });
  db.public.registerFunction({
    name: 'current_database',
    returns: DataType.text,
    implementation: () => 'postgres',
  });
  db.public.registerFunction({
    name: 'current_schema',
    returns: DataType.text,
    implementation: () => 'public',
  });

  const adapter = db.adapters.createPg();
  const require = createRequire(import.meta.url);
  const pg = require('pg') as {
    Pool: unknown;
    Client: unknown;
  };
  pg.Pool = adapter.Pool;
  pg.Client = adapter.Client;

  return db;
}

export function setTestDatabaseEnv(): void {
  process.env.SUPABASE_DB_URL =
    'postgresql://postgres:postgres@localhost:5432/postgres';
  process.env.DB_SSL = 'false';
  process.env.DB_SYNCHRONIZE = 'true';
  process.env.JWT_SECRET = 'test-secret';
}
