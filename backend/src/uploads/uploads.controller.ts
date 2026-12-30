import {
  BadRequestException,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { AuthGuard } from '../common/guards/auth.guard.js';

interface UploadedImage {
  filename: string;
  originalname: string;
  mimetype: string;
  size: number;
}

@Controller('uploads')
@UseGuards(AuthGuard)
export class UploadsController {
  constructor(private readonly config: ConfigService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @UploadedFile() file: UploadedImage | undefined,
    @Req() request: Request,
  ): { url: string } {
    if (!file) {
      throw new BadRequestException('File gambar wajib dipilih.');
    }
    const prefix = this.config.get<string>('API_PREFIX', 'api');
    const appUrl = this.config.get<string>('APP_URL');
    const base = (appUrl ?? `${request.protocol}://${request.get('host')}`).replace(/\/+$/, '');
    return { url: `${base}/${prefix}/uploads/${file.filename}` };
  }
}
