import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AdminModule } from './admin/admin.module.js';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { GovernmentModule } from './government/government.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProfileModule } from './profile/profile.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { RoadmapModule } from './roadmap/roadmap.module.js';
import { SupabaseModule } from './supabase/supabase.module.js';
import { UmkmModule } from './umkm/umkm.module.js';

@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    SupabaseModule,
    AuthModule,
    AdminModule,
    GovernmentModule,
    UmkmModule,
    RoadmapModule,
    ProfileModule,
    ReportsModule,
  ],
})
export class AppModule {}
