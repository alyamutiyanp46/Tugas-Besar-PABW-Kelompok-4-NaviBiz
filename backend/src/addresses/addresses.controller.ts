import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import type { AddressResponse } from '../common/types.js';
import { AddressesService } from './addresses.service.js';
import { AddressDto } from './dto/address.dto.js';

@Controller('addresses')
@UseGuards(AuthGuard)
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Get()
  list(@CurrentUserId() userId: string): Promise<AddressResponse[]> {
    return this.addressesService.list(userId);
  }

  @Post()
  create(
    @CurrentUserId() userId: string,
    @Body() dto: AddressDto,
  ): Promise<AddressResponse> {
    return this.addressesService.create(userId, dto);
  }

  @Patch(':id')
  update(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: AddressDto,
  ): Promise<AddressResponse> {
    return this.addressesService.update(userId, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUserId() userId: string, @Param('id') id: string): Promise<void> {
    return this.addressesService.remove(userId, id);
  }

  @Patch(':id/primary')
  @HttpCode(204)
  setPrimary(@CurrentUserId() userId: string, @Param('id') id: string): Promise<void> {
    return this.addressesService.setPrimary(userId, id);
  }
}
