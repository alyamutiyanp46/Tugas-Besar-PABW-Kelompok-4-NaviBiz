import { Module } from '@nestjs/common';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { StoreController } from './store.controller';
import { StoreService } from './store.service';

@Module({ controllers: [StoreController], providers: [StoreService, SupabaseAuthGuard], exports: [StoreService] })
export class StoreModule {}
