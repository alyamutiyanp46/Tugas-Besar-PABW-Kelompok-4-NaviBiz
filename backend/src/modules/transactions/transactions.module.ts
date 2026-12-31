import { Module } from '@nestjs/common';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { StoreModule } from '../store/store.module';
import { DashboardController, TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';

@Module({ imports: [StoreModule], controllers: [TransactionsController, DashboardController], providers: [TransactionsService, SupabaseAuthGuard] })
export class TransactionsModule {}
