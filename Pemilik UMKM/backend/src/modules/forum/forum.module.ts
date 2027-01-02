import { Module } from '@nestjs/common';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { ForumController } from './forum.controller';
import { ForumService } from './forum.service';

@Module({ controllers: [ForumController], providers: [ForumService, SupabaseAuthGuard] })
export class ForumModule {}
