import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/auth/authenticated-user';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { compatible } from '../../common/http/compat';
import { ForumService } from './forum.service';

@Controller(['forum', 'api/forum'])
@UseGuards(SupabaseAuthGuard)
export class ForumController {
  constructor(private readonly forum: ForumService) {}

  @Get()
  async list(@CurrentUser() user: any) {
    return compatible(await this.forum.list(user));
  }

  @Get(':id/comments')
  async comments(@CurrentUser() user: any, @Param('id') id: string) {
    return compatible(await this.forum.comments(user, id));
  }

  @Get(':id')
  async find(@CurrentUser() user: any, @Param('id') id: string) {
    return compatible(await this.forum.find(user, id));
  }

  @Post()
  async create(@CurrentUser() user: any, @Body() body: Record<string, any>) {
    return compatible(await this.forum.create(user, body));
  }

  @Post(':id/comments')
  async addComment(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { content?: string; text?: string },
  ) {
    return compatible(await this.forum.addComment(user, id, body.content ?? body.text));
  }

  @Put(':id/like')
  async like(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { liked?: boolean },
  ) {
    return compatible(await this.forum.setLike(user, id, body.liked === true));
  }

  @Post(':id/like')
  async likeViaPost(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { liked?: boolean },
  ) {
    return compatible(await this.forum.setLike(user, id, body.liked === true));
  }

  @Post(':id/bookmark')
  async bookmark(@CurrentUser() user: any, @Param('id') id: string) {
    return compatible(await this.forum.toggleBookmark(user, id));
  }

  @Post(':id/poll-vote')
  async votePoll(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { optionId?: string },
  ) {
    return compatible(await this.forum.votePoll(user, id, String(body.optionId || '')));
  }

  @Delete(':id')
  async remove(@CurrentUser() user: any, @Param('id') id: string) {
    return compatible(await this.forum.remove(user, id));
  }
}
