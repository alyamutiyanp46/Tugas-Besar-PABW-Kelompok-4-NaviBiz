import { Module } from '@nestjs/common';
import { ReportMailService } from './report-mail.service.js';
import { AdminReportsController, GovernmentReportsController, PublicReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';

@Module({
  controllers: [PublicReportsController, AdminReportsController, GovernmentReportsController],
  providers: [ReportsService, ReportMailService],
})
export class ReportsModule {}
