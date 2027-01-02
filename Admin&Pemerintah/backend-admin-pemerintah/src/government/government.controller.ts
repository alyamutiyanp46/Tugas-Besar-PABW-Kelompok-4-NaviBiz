import { BadRequestException, Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { AnnouncementDto, CreateTrainingDto, LEGAL_DOC_TYPES, ProgramDto, UpdateAnnouncementDto, UpdateProgramDto, UpdateTrainingDto, VerifyLegalDocDto, type LegalDocTypeValue } from './government.dto.js';
import { GovernmentService } from './government.service.js';

@Controller('government')
@UseGuards(AuthGuard)
@Roles('pemerintah')
export class GovernmentController {
  constructor(private readonly gov: GovernmentService) {}

  @Get('dashboard')
  dashboard() { return this.gov.dashboard(); }

  @Get('businesses')
  businesses() { return this.gov.businesses(); }

  @Get('businesses/:id')
  businessDetail(@Param('id', ParseUUIDPipe) id: string) { return this.gov.businessDetail(id); }

  @Patch('businesses/:id/documents/:type/verify')
  verifyLegalDocument(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('type') type: string,
    @Body() dto: VerifyLegalDocDto,
    @Req() req: any,
  ) {
    const docType = (LEGAL_DOC_TYPES as readonly string[]).includes(type) ? (type as LegalDocTypeValue) : null;
    if (!docType) throw new BadRequestException('Jenis dokumen tidak valid.');
    return this.gov.verifyLegalDocument(id, docType, dto, req.authUser.id);
  }

  @Get('trainings')
  listTrainings() { return this.gov.listTrainings(); }

  @Post('trainings')
  createTraining(@Body() dto: CreateTrainingDto, @Req() req: any) { return this.gov.createTraining(dto, req.authUser.id); }

  @Patch('trainings/:id')
  updateTraining(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTrainingDto) { return this.gov.updateTraining(id, dto); }

  @Delete('trainings/:id')
  deleteTraining(@Param('id', ParseUUIDPipe) id: string) { return this.gov.deleteTraining(id); }

  @Get('programs/access-summary')
  accessSummary() { return this.gov.accessSummary(); }

  @Get('programs')
  listPrograms() { return this.gov.listPrograms(); }

  @Post('programs')
  createProgram(@Body() dto: ProgramDto, @Req() req: any) { return this.gov.createProgram(dto, req.authUser.id); }

  @Patch('programs/:id')
  updateProgram(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateProgramDto) { return this.gov.updateProgram(id, dto); }

  @Delete('programs/:id')
  deleteProgram(@Param('id', ParseUUIDPipe) id: string) { return this.gov.deleteProgram(id); }

  @Get('announcements')
  listAnnouncements() { return this.gov.listAnnouncements(); }

  @Post('announcements')
  createAnnouncement(@Body() dto: AnnouncementDto, @Req() req: any) { return this.gov.createAnnouncement(dto, req.authUser.id); }

  @Patch('announcements/:id')
  updateAnnouncement(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateAnnouncementDto) { return this.gov.updateAnnouncement(id, dto); }

  @Delete('announcements/:id')
  deleteAnnouncement(@Param('id', ParseUUIDPipe) id: string) { return this.gov.deleteAnnouncement(id); }
}
