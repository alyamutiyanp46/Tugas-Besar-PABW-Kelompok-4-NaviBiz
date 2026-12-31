import { Module } from '@nestjs/common';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { StoreModule } from '../store/store.module';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({ imports: [StoreModule], controllers: [ProductsController], providers: [ProductsService, SupabaseAuthGuard] })
export class ProductsModule {}
