import { Module } from '@nestjs/common';
import { GovernmentModule } from '../government/government.module.js';
import { UmkmController } from './umkm.controller.js';
import { UmkmService } from './umkm.service.js';

@Module({ imports: [GovernmentModule], controllers: [UmkmController], providers: [UmkmService] })
export class UmkmModule {}
