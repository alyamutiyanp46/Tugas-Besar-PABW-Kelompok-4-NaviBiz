import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Produk } from '../pencarian/entities/produk.entity.js';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { createImageMulterOptions } from '../common/utils/upload.config.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UsersModule } from '../users/users.module.js';
import { BusinessCategory } from './entities/business-category.entity.js';
import { ForumComment } from './entities/forum-comment.entity.js';
import { ForumPost } from './entities/forum-post.entity.js';
import { OwnerTransaction } from './entities/owner-transaction.entity.js';
import { Store } from './entities/store.entity.js';
import { ForumController } from './forum.controller.js';
import { ForumService } from './forum.service.js';
import { OwnerProductsController } from './owner-products.controller.js';
import { OwnerProductsService } from './owner-products.service.js';
import { StoreController } from './store.controller.js';
import { StoreService } from './store.service.js';
import { TransactionsController } from './transactions.controller.js';
import { TransactionsService } from './transactions.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BusinessCategory,
      Store,
      OwnerTransaction,
      ForumPost,
      ForumComment,
      Produk,
      Toko,
    ]),
    UsersModule,
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: createImageMulterOptions,
    }),
  ],
  controllers: [
    StoreController,
    OwnerProductsController,
    TransactionsController,
    ForumController,
  ],
  providers: [
    StoreService,
    OwnerProductsService,
    TransactionsService,
    ForumService,
    RolesGuard,
  ],
})
export class OwnerModule {}
