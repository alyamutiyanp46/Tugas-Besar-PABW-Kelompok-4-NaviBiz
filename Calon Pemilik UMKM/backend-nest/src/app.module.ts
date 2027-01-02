import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseModule } from './supabase/supabase.service';
import { AuthController } from './auth/auth.controller';
import { ProfileController } from './profile/profile.controller';
import { OnboardingController } from './onboarding/onboarding.controller';
import { RoadmapController } from './roadmap/roadmap.controller';
import { BusinessPlanController } from './business-plan/business-plan.controller';
import { StorageController } from './storage/storage.controller';
import { OpportunitiesController } from './opportunities/opportunities.controller';
import { ForumController } from './forum/forum.controller';
import { AiChatController } from './ai-chat/ai-chat.controller';
import { NotificationsController } from './notifications/notifications.controller';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), SupabaseModule],
  controllers: [
    AuthController,
    ProfileController,
    OnboardingController,
    RoadmapController,
    BusinessPlanController,
    StorageController,
    OpportunitiesController,
    ForumController,
    AiChatController,
    NotificationsController,
  ],
})
export class AppModule {}
