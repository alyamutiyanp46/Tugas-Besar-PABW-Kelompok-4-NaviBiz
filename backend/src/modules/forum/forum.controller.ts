import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/auth/authenticated-user';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { compatible } from '../../common/http/compat';
import { ForumService } from './forum.service';

@Controller(['forum', 'api/forum'])
@UseGuards(SupabaseAuthGuard)
export class ForumController {
  constructor(private readonly forum: ForumService) {}
  @Get() async list(@CurrentUser() user: any) { return compatible(await this.forum.list(user)); }
  @Get(':id') async find(@CurrentUser() user: any, @Param('id') id: string) { return compatible(await this.forum.find(user, id)); }
  @Post() async create(@CurrentUser() user: any, @Body() body: Record<string, any>) { return compatible(await this.forum.create(user, body)); }
  @Put(':id/like') async like(@CurrentUser() user: any, @Param('id') id: string, @Body() body: { liked?: boolean }) { return compatible(await this.forum.setLike(user, id, body.liked === true)); }
}
