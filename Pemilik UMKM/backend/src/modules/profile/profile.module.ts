import { Module } from '@nestjs/common';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { AuthModule } from '../auth/auth.module';
import { CandidateProfileController, UserController } from './profile.controller';
import { ProfileService } from './profile.service';

@Module({ imports: [AuthModule], controllers: [UserController, CandidateProfileController], providers: [ProfileService, SupabaseAuthGuard] })
export class ProfileModule {}
