import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseModule } from './common/supabase/supabase.module';
import { HealthController } from './health.controller';
import { AuthModule } from './modules/auth/auth.module';
import { ProfileModule } from './modules/profile/profile.module';
import { StoreModule } from './modules/store/store.module';
import { ProductsModule } from './modules/products/products.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { SalesModule } from './modules/sales/sales.module';
import { ForumModule } from './modules/forum/forum.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), SupabaseModule, AuthModule, ProfileModule, StoreModule, ProductsModule, TransactionsModule, SalesModule, ForumModule],
  controllers: [HealthController],
})
export class AppModule { }
