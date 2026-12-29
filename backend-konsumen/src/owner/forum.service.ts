import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  CreateForumCommentDto,
  CreateForumPostDto,
  LikeForumPostDto,
} from './dto/forum.dto.js';
import { ForumComment } from './entities/forum-comment.entity.js';
import { ForumPost } from './entities/forum-post.entity.js';

export interface ForumPostResponse {
  id: number;
  author: string;
  title: string;
  body: string;
  category: string;
  tags: string;
  image: string | null;
  likes: number;
  created_at: string;
}

export interface ForumCommentResponse {
  id: number;
  forum_id: number;
  author: string;
  text: string;
  created_at: string;
}

@Injectable()
export class ForumService {
  constructor(
    @InjectRepository(ForumPost) private readonly posts: Repository<ForumPost>,
    @InjectRepository(ForumComment)
    private readonly comments: Repository<ForumComment>,
  ) {}

  private toPostResponse(post: ForumPost): ForumPostResponse {
    return {
      id: post.id,
      author: post.author,
      title: post.title,
      body: post.body,
      category: post.category,
      tags: post.tags,
      image: post.image,
      likes: post.likes,
      created_at:
        post.createdAt instanceof Date
          ? post.createdAt.toISOString()
          : String(post.createdAt),
    };
  }

  private toCommentResponse(comment: ForumComment): ForumCommentResponse {
    return {
      id: comment.id,
      forum_id: comment.forumId,
      author: comment.author,
      text: comment.text,
      created_at:
        comment.createdAt instanceof Date
          ? comment.createdAt.toISOString()
          : String(comment.createdAt),
    };
  }

  async list(): Promise<ForumPostResponse[]> {
    const posts = await this.posts.find({ order: { createdAt: 'DESC', id: 'DESC' } });
    return posts.map((post) => this.toPostResponse(post));
  }

  async get(id: number): Promise<ForumPostResponse> {
    const post = await this.posts.findOne({ where: { id } });
    if (!post) throw new NotFoundException('Post not found');
    return this.toPostResponse(post);
  }

  async create(dto: CreateForumPostDto): Promise<ForumPostResponse> {
    const body = dto.content?.trim() ?? '';
    if (!body) throw new BadRequestException('Content is required');

    const post = await this.posts.save(
      this.posts.create({
        author: dto.author?.trim() || 'Pengunjung',
        title: '',
        body,
        category: dto.category?.trim() || 'Umum',
        tags: dto.tags?.trim() || '',
        image: dto.image ?? null,
        likes: 0,
        createdAt: new Date(),
      }),
    );
    return this.toPostResponse(post);
  }

  async like(id: number, dto: LikeForumPostDto): Promise<{ likes: number }> {
    const post = await this.posts.findOne({ where: { id } });
    if (!post) throw new NotFoundException('Post not found');
    post.likes = Number.isFinite(Number(dto.likes)) ? Number(dto.likes) : 0;
    await this.posts.save(post);
    return { likes: post.likes };
  }

  async listComments(id: number): Promise<ForumCommentResponse[]> {
    const comments = await this.comments.find({
      where: { forumId: id },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    return comments.map((comment) => this.toCommentResponse(comment));
  }

  async addComment(id: number, dto: CreateForumCommentDto): Promise<ForumCommentResponse> {
    const post = await this.posts.findOne({ where: { id } });
    if (!post) throw new NotFoundException('Post not found');

    const text = dto.text?.trim() ?? '';
    if (!text) throw new BadRequestException('Text is required');

    const comment = await this.comments.save(
      this.comments.create({
        forumId: id,
        author: dto.author?.trim() || 'Pengunjung',
        text,
        createdAt: new Date(),
      }),
    );
    return this.toCommentResponse(comment);
  }
}
