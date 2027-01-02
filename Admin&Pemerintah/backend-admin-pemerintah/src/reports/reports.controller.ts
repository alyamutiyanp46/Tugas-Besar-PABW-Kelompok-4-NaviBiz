import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { CreateReportDto, ListReportsQueryDto, UpdateReportDto } from './reports.dto.js';
import { ReportsService } from './reports.service.js';

/** Endpoint publik untuk 3 frontend role. Tanpa token. */
@Controller('reports')
export class PublicReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Post()
  create(@Body() dto: CreateReportDto) {
    return this.reports.create(dto);
  }
}

/** Kotak masuk laporan untuk Admin (semua role). */
@Controller('admin/reports/inbox')
@UseGuards(AuthGuard)
@Roles('admin')
export class AdminReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get()
  list(@Query() q: ListReportsQueryDto) {
    return this.reports.listAdmin(q);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateReportDto, @Req() req: any) {
    return this.reports.updateAdmin(id, dto, req.authUser.id);
  }
}

/** Kotak masuk laporan untuk Pemerintah (hanya pelapor pemilik_umkm). */
@Controller('government/reports/inbox')
@UseGuards(AuthGuard)
@Roles('pemerintah')
export class GovernmentReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get()
  list(@Query() q: ListReportsQueryDto) {
    return this.reports.listGovernment(q);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateReportDto, @Req() req: any) {
    return this.reports.updateGovernment(id, dto, req.authUser.id);
  }
}
