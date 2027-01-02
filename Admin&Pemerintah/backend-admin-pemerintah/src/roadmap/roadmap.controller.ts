import { Body, Controller, ForbiddenException, Get, Post, Put, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../auth/auth.guard.js';
import { SaveStage4Dto, UploadLegalProofDto } from './roadmap.dto.js';
import { RoadmapService, type UploadedDoc } from './roadmap.service.js';

function ownerId(req: any): string {
  if (!req.owner) throw new ForbiddenException('Endpoint ini hanya untuk pemilik UMKM.');
  return req.owner.id;
}

@Controller('roadmap')
@UseGuards(AuthGuard)
export class RoadmapController {
  constructor(private readonly roadmap: RoadmapService) {}

  @Get('stage-4')
  async getStage4(@Req() req: any) {
    return { data: await this.roadmap.getStage4(ownerId(req)) };
  }

  @Put('stage-4')
  async saveStage4(@Req() req: any, @Body() dto: SaveStage4Dto) {
    return { data: await this.roadmap.saveStage4(ownerId(req), dto) };
  }
}

@Controller('storage')
@UseGuards(AuthGuard)
export class StorageController {
  constructor(private readonly roadmap: RoadmapService) {}

  @Post('legal-proof')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  uploadLegalProof(
    @Req() req: any,
    @Body() dto: UploadLegalProofDto,
    @UploadedFile() file: UploadedDoc | undefined,
  ) {
    return this.roadmap.uploadLegalProof(ownerId(req), dto.docKey, file);
  }
}
