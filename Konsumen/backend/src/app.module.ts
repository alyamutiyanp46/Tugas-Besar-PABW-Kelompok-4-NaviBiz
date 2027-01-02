import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, type TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AddressesModule } from './addresses/addresses.module.js';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { ChatModule } from './chat/chat.module.js';
import { CheckoutModule } from './checkout/checkout.module.js';
import { DatabaseModule } from './database/database.module.js';
import { FavoritesModule } from './favorites/favorites.module.js';
import { OwnerModule } from './owner/owner.module.js';
import { PembinaanModule } from './pembinaan/pembinaan.module.js';
import { PencarianModule } from './pencarian/pencarian.module.js';
import { PesananModule } from './pesanan/pesanan.module.js';
import { SupabaseModule } from './supabase/supabase.module.js';
import { UploadsModule } from './uploads/uploads.module.js';
import { UsersModule } from './users/users.module.js';

function toBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === '') return fallback;
  return ['true', '1', 'yes', 'on'].includes(value.trim().toLowerCase());
}

function toPositiveNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function normalizeDatabaseUrl(raw: string): string {
  try {
    const url = new URL(raw);
    // `sslmode` di URL akan menimpa opsi `ssl` TypeORM. Kontrol SSL cukup lewat
    // DB_SSL / DB_SSL_REJECT_UNAUTHORIZED agar koneksi pooler Supabase konsisten.
    url.searchParams.delete('sslmode');
    return url.toString();
  } catch {
    return raw;
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        // Supabase menyediakan connection string Postgres pada:
        // Project Settings -> Database -> Connection string -> Session pooler (URI).
        const url = (
          config.get<string>('SUPABASE_DB_URL') ??
          config.get<string>('DATABASE_URL') ??
          ''
        ).trim();
        if (!url) {
          throw new Error(
            'SUPABASE_DB_URL (atau DATABASE_URL) belum diatur. Salin connection string ' +
              'Postgres dari dashboard Supabase (Session pooler, port 5432) ke backend/.env.',
          );
        }

        const sslEnabled = toBoolean(config.get<string>('DB_SSL'), true);
        const rejectUnauthorized = toBoolean(
          config.get<string>('DB_SSL_REJECT_UNAUTHORIZED'),
          false,
        );

        return {
          type: 'postgres',
          url: normalizeDatabaseUrl(url),
          ssl: sslEnabled ? { rejectUnauthorized } : false,
          schema: config.get<string>('DB_SCHEMA', 'public'),
          autoLoadEntities: true,
          // Proyek ini membuat/menyelaraskan tabel otomatis dari entity.
          // Set DB_SYNCHRONIZE=false bila skema dikelola manual lewat SQL editor.
          synchronize: toBoolean(config.get<string>('DB_SYNCHRONIZE'), true),
          logging: toBoolean(config.get<string>('DB_LOGGING'), false),
          extra: {
            max: toPositiveNumber(config.get<string>('DB_POOL_MAX'), 10),
            connectionTimeoutMillis: toPositiveNumber(
              config.get<string>('DB_CONNECT_TIMEOUT_MS'),
              10000,
            ),
            idleTimeoutMillis: toPositiveNumber(
              config.get<string>('DB_IDLE_TIMEOUT_MS'),
              30000,
            ),
          },
          retryAttempts: 5,
          retryDelay: 3000,
        };
      },
    }),
    DatabaseModule,
    SupabaseModule,
    AuthModule,
    UsersModule,
    PencarianModule,
    FavoritesModule,
    AddressesModule,
    PesananModule,
    CheckoutModule,
    PembinaanModule,
    UploadsModule,
    OwnerModule,
    ChatModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
