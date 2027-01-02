import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import {
  ChartQueryDto,
  CreateTransactionDto,
  ListTransactionsQueryDto,
} from './dto/transaction.dto.js';
import { ownerOk } from './owner-response.js';
import { TransactionsService } from './transactions.service.js';

@Controller('transactions')
@UseGuards(AuthGuard, RolesGuard)
@Roles('umkm', 'admin')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  /** Harus dideklarasikan sebelum `:id` agar tidak tertangkap sebagai id. */
  @Get('chart')
  async chart(@CurrentUserId() userId: string, @Query() query: ChartQueryDto) {
    return ownerOk(await this.transactionsService.chart(userId, query), 'Data chart.');
  }

  @Get()
  async list(
    @CurrentUserId() userId: string,
    @Query() query: ListTransactionsQueryDto,
  ) {
    return ownerOk(await this.transactionsService.list(userId, query), 'Daftar transaksi.');
  }

  @Post()
  async create(@CurrentUserId() userId: string, @Body() dto: CreateTransactionDto) {
    return ownerOk(
      await this.transactionsService.create(userId, dto),
      'Transaksi berhasil disimpan.',
    );
  }

  @Get(':id')
  async get(@CurrentUserId() userId: string, @Param('id', ParseIntPipe) id: number) {
    return ownerOk(await this.transactionsService.get(userId, id), 'Detail transaksi.');
  }

  @Delete(':id')
  @HttpCode(200)
  async remove(@CurrentUserId() userId: string, @Param('id', ParseIntPipe) id: number) {
    return ownerOk(await this.transactionsService.remove(userId, id), 'Transaksi berhasil dihapus.');
  }
}
