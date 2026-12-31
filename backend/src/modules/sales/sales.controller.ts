import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/auth/authenticated-user';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { compatible } from '../../common/http/compat';
import { SalesService } from './sales.service';
import { CreateSaleDto } from './sale.dto';

@Controller(['sales', 'api/sales'])
@UseGuards(SupabaseAuthGuard)
export class SalesController {
  constructor(private readonly sales: SalesService) {}
  @Get() async list(@CurrentUser() user: any) { return compatible(await this.sales.list(user)); }
  @Get(':id') async find(@CurrentUser() user: any, @Param('id') id: string) { return compatible(await this.sales.list(user, id)); }
  @Post() async create(@CurrentUser() user: any, @Body() body: CreateSaleDto) { return compatible(await this.sales.create(user, body)); }
}
