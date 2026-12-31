import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/auth/authenticated-user';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { compatible } from '../../common/http/compat';
import { ProfileService } from './profile.service';

@Controller(['users', 'api/users'])
@UseGuards(SupabaseAuthGuard)
export class UserController {
  constructor(private readonly profiles: ProfileService) {}
  @Get('me') async getMe(@CurrentUser() user: any) { return compatible(await this.profiles.get(user)); }
  @Patch('me') async updateMe(@CurrentUser() user: any, @Body() body: Record<string, any>) { return compatible(await this.profiles.update(user, body)); }
  @Get('me/settings') async getSettings(@CurrentUser() user: any) { return compatible(await this.profiles.settings(user)); }
  @Patch('me/settings') async updateSettings(@CurrentUser() user: any, @Body() body: Record<string, any>) { return compatible(await this.profiles.updateSettings(user, body)); }
}

@Controller(['profile', 'api/profile'])
@UseGuards(SupabaseAuthGuard)
export class CandidateProfileController {
  constructor(private readonly profiles: ProfileService) {}
  @Get('me') async getMe(@CurrentUser() user: any) { return compatible(await this.profiles.get(user)); }
  @Patch('me') async updateMe(@CurrentUser() user: any, @Body() body: Record<string, any>) { return compatible(await this.profiles.update(user, body)); }
  @Post('upgrade-role') async upgrade(@CurrentUser() user: any, @Body() body: { targetRole?: string }) { return compatible(await this.profiles.upgradeRole(user, body.targetRole ?? '')); }
}
