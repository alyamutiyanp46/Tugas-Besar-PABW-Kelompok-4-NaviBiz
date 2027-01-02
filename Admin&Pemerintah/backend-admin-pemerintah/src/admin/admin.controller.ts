import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import {
  CreateAnnouncementDto, ListBusinessesQueryDto, ListUsersQueryDto, ReportQueryDto,
  SaveSettingsDto, UpdateBusinessDto, UpdateServiceInfoDto, UpdateUserDto, UpdateUserStatusDto,
} from './admin.dto.js';
import { AdminService, type UploadedImage } from './admin.service.js';

@Controller('admin')
@UseGuards(AuthGuard)
@Roles('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('dashboard')
  dashboard() { return this.admin.dashboard(); }

  @Get('users')
  listUsers(@Query() q: ListUsersQueryDto) { return this.admin.listUsers(q); }

  @Get('users/:id')
  getUser(@Param('id', ParseUUIDPipe) id: string) { return this.admin.getUser(id); }

  @Patch('users/:id/status')
  updateUserStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserStatusDto, @Req() req: any) {
    return this.admin.updateUserStatus(id, dto, req.authUser.id);
  }

  @Patch('users/:id')
  updateUser(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto, @Req() req: any) {
    return this.admin.updateUser(id, dto, req.authUser.id);
  }

  @Get('reports')
  report(@Query() q: ReportQueryDto) { return this.admin.report(q.period); }

  @Get('businesses')
  listBusinesses(@Query() q: ListBusinessesQueryDto) { return this.admin.listBusinesses(q); }

  @Patch('businesses/:id')
  updateBusiness(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBusinessDto, @Req() req: any) {
    return this.admin.updateBusiness(id, dto, req.authUser.id);
  }

  @Get('service-info')
  listServiceInfo() { return this.admin.listServiceInfo(); }

  @Patch('service-info/:id')
  updateServiceInfo(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateServiceInfoDto, @Req() req: any) {
    return this.admin.updateServiceInfo(id, dto, req.authUser.id);
  }

  @Get('activity-logs')
  listActivityLogs() { return this.admin.listActivityLogs(); }

  @Get('settings')
  getSettings(@Req() req: any) { return this.admin.getSettings(req.authUser.id); }

  @Patch('settings')
  saveSettings(@Req() req: any, @Body() dto: SaveSettingsDto) {
    return this.admin.saveSettings(req.authUser.id, dto);
  }

  @Post('announcements')
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 2 * 1024 * 1024 } }))
  createAnnouncement(@Body() dto: CreateAnnouncementDto, @UploadedFile() file: UploadedImage | undefined, @Req() req: any) {
    return this.admin.createAnnouncement(dto, file, req.authUser.id);
  }
}
