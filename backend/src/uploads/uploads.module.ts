import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { createImageMulterOptions } from '../common/utils/upload.config.js';
import { UploadsController } from './uploads.controller.js';

@Module({
  imports: [
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: createImageMulterOptions,
    }),
  ],
  controllers: [UploadsController],
})
export class UploadsModule {}
