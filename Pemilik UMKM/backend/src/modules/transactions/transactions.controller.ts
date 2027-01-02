import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/auth/authenticated-user';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { compatible } from '../../common/http/compat';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './transaction.dto';

@Controller(['transactions', 'api/transactions'])
@UseGuards(SupabaseAuthGuard)
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}
  @Get('chart') async chart(@CurrentUser() user: any, @Query('period') period = 'weekly') { return compatible(await this.transactions.chart(user, period)); }
  @Get() async list(@CurrentUser() user: any, @Query() filters: Record<string, any>) { return compatible(await this.transactions.list(user, filters)); }
  @Post() async create(@CurrentUser() user: any, @Body() body: CreateTransactionDto) { return compatible(await this.transactions.create(user, body)); }
  @Delete(':id') async remove(@CurrentUser() user: any, @Param('id') id: string) { return compatible(await this.transactions.remove(user, id)); }
}

@Controller(['dashboard', 'api/dashboard'])
@UseGuards(SupabaseAuthGuard)
export class DashboardController {
  constructor(private readonly transactions: TransactionsService) {}
  @Get(['', 'summary']) async summary(@CurrentUser() user: any) { return compatible(await this.transactions.dashboard(user)); }
}
