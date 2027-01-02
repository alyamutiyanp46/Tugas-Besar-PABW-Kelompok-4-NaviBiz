import { Module } from '@nestjs/common';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { StoreModule } from '../store/store.module';
import { SalesController } from './sales.controller';
import { SalesService } from './sales.service';

@Module({ imports: [StoreModule], controllers: [SalesController], providers: [SalesService, SupabaseAuthGuard] })
export class SalesModule {}
