import { Body, Controller, Get, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/auth/authenticated-user';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { compatible } from '../../common/http/compat';
import { StoreService } from './store.service';
import { StoreSaveDto } from './store.dto';

@Controller(['store', 'api/store'])
export class StoreController {
  constructor(private readonly stores: StoreService) {}
  @Get() @UseGuards(SupabaseAuthGuard) async get(@CurrentUser() user: any) { return compatible(await this.stores.get(user)); }
  @Post() @UseGuards(SupabaseAuthGuard) async create(@CurrentUser() user: any, @Body() body: StoreSaveDto) { return compatible(await this.stores.save(user, body)); }
  @Put() @UseGuards(SupabaseAuthGuard) async update(@CurrentUser() user: any, @Body() body: StoreSaveDto) { return compatible(await this.stores.save(user, body)); }
  @Patch() @UseGuards(SupabaseAuthGuard) async patch(@CurrentUser() user: any, @Body() body: StoreSaveDto) { return compatible(await this.stores.save(user, body)); }
  @Get('categories') async categories() { return compatible(await this.stores.categories()); }
}
