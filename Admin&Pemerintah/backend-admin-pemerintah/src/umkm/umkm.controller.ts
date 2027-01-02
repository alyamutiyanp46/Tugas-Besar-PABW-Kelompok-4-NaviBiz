import { Controller, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { UmkmService } from './umkm.service.js';

@Controller('umkm')
@UseGuards(AuthGuard)
export class UmkmController {
  constructor(private readonly umkm: UmkmService) {}

  @Get('trainings')
  listTrainings() { return this.umkm.listTrainings(); }

  @Post('trainings/:id/access')
  accessTraining(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) { return this.umkm.accessTraining(id, req.authUser.id); }

  @Get('programs')
  listPrograms() { return this.umkm.listPrograms(); }

  @Post('programs/:id/access')
  accessProgram(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) { return this.umkm.accessProgram(id, req.authUser.id); }

  @Get('announcements')
  listAnnouncements() { return this.umkm.listAnnouncements(); }
}
