import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import type { ProfileSettings, UserResponse } from '../common/types.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { UpdateSettingsDto } from './dto/update-settings.dto.js';
import { UsersService } from './users.service.js';

@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getMe(@CurrentUserId() userId: string): Promise<UserResponse> {
    return this.usersService.getProfile(userId);
  }

  @Patch('me')
  updateMe(
    @CurrentUserId() userId: string,
    @Body() dto: UpdateProfileDto,
  ): Promise<UserResponse> {
    return this.usersService.updateProfile(userId, dto);
  }

  @Get('me/settings')
  getSettings(@CurrentUserId() userId: string): Promise<ProfileSettings> {
    return this.usersService.getSettings(userId);
  }

  @Patch('me/settings')
  updateSettings(
    @CurrentUserId() userId: string,
    @Body() dto: UpdateSettingsDto,
  ): Promise<ProfileSettings> {
    return this.usersService.updateSettings(userId, dto);
  }
}
