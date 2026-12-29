import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import {
  CreateForumCommentDto,
  CreateForumPostDto,
  LikeForumPostDto,
} from './dto/forum.dto.js';
import { ForumService } from './forum.service.js';
import { ownerOk } from './owner-response.js';

@Controller('forum')
@UseGuards(AuthGuard, RolesGuard)
@Roles('umkm', 'admin')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  @Get()
  async list() {
    return ownerOk(await this.forumService.list(), 'Daftar postingan forum.');
  }

  @Get(':id/comments')
  async listComments(@Param('id', ParseIntPipe) id: number) {
    return ownerOk(await this.forumService.listComments(id), 'Daftar komentar.');
  }

  @Post(':id/comments')
  async addComment(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateForumCommentDto,
  ) {
    return ownerOk(await this.forumService.addComment(id, dto), 'Comment added');
  }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number) {
    return ownerOk(await this.forumService.get(id), 'Detail postingan.');
  }

  @Post()
  async create(@Body() dto: CreateForumPostDto) {
    return ownerOk(await this.forumService.create(dto), 'Post created');
  }

  @Put(':id/like')
  async like(@Param('id', ParseIntPipe) id: number, @Body() dto: LikeForumPostDto) {
    return ownerOk(await this.forumService.like(id, dto), 'Likes updated');
  }
}
