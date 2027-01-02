import { Module } from '@nestjs/common';
import { RoadmapController, StorageController } from './roadmap.controller.js';
import { RoadmapService } from './roadmap.service.js';

@Module({
  controllers: [RoadmapController, StorageController],
  providers: [RoadmapService],
})
export class RoadmapModule {}
