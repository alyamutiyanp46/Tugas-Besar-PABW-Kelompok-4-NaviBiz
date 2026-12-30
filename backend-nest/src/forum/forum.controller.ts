import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { SupabaseService } from '../supabase/supabase.service';
import { AuthUser, CurrentUser, OptionalAuthGuard, SupabaseAuthGuard } from '../common/auth.guard';

@Controller('forum')
export class ForumController {
  constructor(private readonly supabase: SupabaseService) {}

  private async hydrateThreads(rows: any[], currentUserId?: string) {
    if (!rows.length) return [];
    const ids = rows.map((r) => r.id);

    const [pollsRes, likesRes, bookmarksRes, votesRes] = await Promise.all([
      this.supabase.admin.from('forum_poll_options').select('*').in('thread_id', ids),
      currentUserId
        ? this.supabase.admin
            .from('forum_likes')
            .select('thread_id')
            .eq('user_id', currentUserId)
            .in('thread_id', ids)
        : Promise.resolve({ data: [] }),
      currentUserId
        ? this.supabase.admin
            .from('forum_bookmarks')
            .select('thread_id')
            .eq('user_id', currentUserId)
            .in('thread_id', ids)
        : Promise.resolve({ data: [] }),
      currentUserId
        ? this.supabase.admin
            .from('forum_poll_votes')
            .select('thread_id, option_id')
            .eq('user_id', currentUserId)
            .in('thread_id', ids)
        : Promise.resolve({ data: [] }),
    ]);

    const likedSet = new Set((likesRes.data || []).map((x: any) => x.thread_id));
    const bookmarkedSet = new Set((bookmarksRes.data || []).map((x: any) => x.thread_id));
    const voteMap = new Map<string, string>();
    (votesRes.data || []).forEach((v: any) => voteMap.set(v.thread_id, v.option_id));

    return rows.map((t) => {
      const pollOptions = (pollsRes.data || [])
        .filter((o: any) => o.thread_id === t.id)
        .map((o: any) => ({ id: o.id, label: o.label, votes: o.votes }));

      return {
        id: t.id,
        userId: t.user_id,
        authorName: t.author_name,
        authorBusiness: t.author_business,
        roleBadge: t.role_badge,
        category: t.category,
        content: t.content,
        tags: t.tags || [],
        mediaUrls: t.media_urls || [],
        linkUrl: t.link_url || null,
        pollOptions: pollOptions.length > 0 ? pollOptions : null,
        userVotedOptionId: voteMap.get(t.id) || null,
        likesCount: t.likes_count || 0,
        isLiked: likedSet.has(t.id),
        isBookmarked: bookmarkedSet.has(t.id),
        commentsCount: t.comments_count || 0,
        createdAt: new Date(t.created_at).toLocaleString('id-ID'),
      };
    });
  }

  @Get('threads')
  @UseGuards(OptionalAuthGuard)
  async listThreads(
    @CurrentUser() user: AuthUser | undefined,
    @Query('tab') tab = 'Semua',
    @Query('category') category = 'Umum',
    @Query('search') search = '',
    @Query('page') pageStr = '1',
    @Query('limit') limitStr = '20',
  ) {
    const page = Math.max(1, Number(pageStr) || 1);
    const limit = Math.min(50, Math.max(1, Number(limitStr) || 20));
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = this.supabase.admin.from('forum_threads').select('*', { count: 'exact' });
    if (category && category !== 'Umum') query = query.eq('category', category);
    if (tab === 'Untukmu') query = query.in('category', ['Kuliner', 'Umum', 'Tips Bisnis']);
    if (search.trim()) {
      const q = search.trim();
      query = query.or(`content.ilike.%${q}%,author_name.ilike.%${q}%`);
    }

    query =
      tab === 'Terpopuler'
        ? query.order('likes_count', { ascending: false })
        : query.order('created_at', { ascending: false });

    const { data, count } = await query.range(from, to);
    const items = await this.hydrateThreads(data || [], user?.id);
    const total = count ?? items.length;

    return {
      success: true,
      data: {
        items,
        meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      },
    };
  }

  @Get('threads/:id')
  @UseGuards(OptionalAuthGuard)
  async getThread(@CurrentUser() user: AuthUser | undefined, @Param('id') id: string) {
    const { data: row } = await this.supabase.admin
      .from('forum_threads')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (!row) throw new NotFoundException('Postingan tidak ditemukan.');

    const [thread] = await this.hydrateThreads([row], user?.id);
    const { data: comments } = await this.supabase.admin
      .from('forum_comments')
      .select('*')
      .eq('thread_id', id)
      .order('created_at', { ascending: true });

    return {
      success: true,
      data: {
        ...thread,
        comments: (comments || []).map((c: any) => ({
          id: c.id,
          threadId: c.thread_id,
          authorName: c.author_name,
          authorRole: c.author_role,
          content: c.content,
          createdAt: new Date(c.created_at).toLocaleString('id-ID'),
        })),
      },
    };
  }

  @Post('threads')
  @UseGuards(SupabaseAuthGuard)
  @UseInterceptors(FilesInterceptor('media', 4))
  async createThread(
    @CurrentUser() user: AuthUser,
    @Body() body: any,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ) {
    const content = (body?.content || '').trim();
    const category = body?.category || 'Umum';
    const linkUrl = (body?.linkUrl || '').trim() || null;

    if (!content && files.length === 0) {
      throw new BadRequestException('Isi postingan atau gambar wajib diisi.');
    }

    const mediaUrls: string[] = [];
    for (const file of files) {
      const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${user.id}/${Date.now()}_${safeName}`;
      const { error } = await this.supabase.admin.storage
        .from('forum-media')
        .upload(path, file.buffer, { contentType: file.mimetype });
      if (!error) {
        const { data: pub } = this.supabase.admin.storage.from('forum-media').getPublicUrl(path);
        if (pub?.publicUrl) mediaUrls.push(pub.publicUrl);
      }
    }

    const { data: profile } = await this.supabase.admin
      .from('profiles')
      .select('name, role')
      .eq('id', user.id)
      .single();
    const { data: bplan } = await this.supabase.admin
      .from('business_plans')
      .select('nama_usaha')
      .eq('user_id', user.id)
      .maybeSingle();

    const { data: created, error: insErr } = await this.supabase.admin
      .from('forum_threads')
      .insert({
        user_id: user.id,
        author_name: profile?.name || 'Pengguna',
        author_business: bplan?.nama_usaha || 'Calon Wirausaha',
        role_badge: profile?.role === 'pemilik_umkm' ? 'PEMILIK' : 'CALON PEMILIK',
        category,
        content,
        tags: [`#${String(category).replace(/\s+/g, '')}`],
        media_urls: mediaUrls,
        link_url: linkUrl,
      })
      .select('*')
      .single();

    if (insErr) throw new BadRequestException(insErr.message);

    if (body?.pollOptions) {
      let opts: string[] = [];
      try {
        opts = typeof body.pollOptions === 'string' ? JSON.parse(body.pollOptions) : body.pollOptions;
      } catch {
        opts = [];
      }
      const valid = opts.map((l) => String(l).trim()).filter(Boolean);
      if (valid.length >= 2) {
        await this.supabase.admin
          .from('forum_poll_options')
          .insert(valid.map((label) => ({ thread_id: created.id, label, votes: 0 })));
      }
    }

    const [hydrated] = await this.hydrateThreads([created], user.id);
    return { success: true, data: hydrated };
  }

  @Delete('threads/:id')
  @UseGuards(SupabaseAuthGuard)
  async deleteThread(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    const { data: row } = await this.supabase.admin
      .from('forum_threads')
      .select('user_id')
      .eq('id', id)
      .maybeSingle();
    if (!row) throw new NotFoundException('Postingan tidak ditemukan.');
    if (row.user_id !== user.id) throw new ForbiddenException('Kamu tidak berhak menghapus postingan ini.');

    await this.supabase.admin.from('forum_threads').delete().eq('id', id);
    return { success: true, data: true };
  }

  @Post('threads/:id/like')
  @UseGuards(SupabaseAuthGuard)
  async toggleLike(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    const { data: existing } = await this.supabase.admin
      .from('forum_likes')
      .select('thread_id')
      .eq('thread_id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    const { data: thread } = await this.supabase.admin
      .from('forum_threads')
      .select('*')
      .eq('id', id)
      .single();

    if (existing) {
      await this.supabase.admin
        .from('forum_likes')
        .delete()
        .eq('thread_id', id)
        .eq('user_id', user.id);
      await this.supabase.admin
        .from('forum_threads')
        .update({ likes_count: Math.max(0, (thread.likes_count || 0) - 1) })
        .eq('id', id);
    } else {
      await this.supabase.admin
        .from('forum_likes')
        .insert({ thread_id: id, user_id: user.id });
      await this.supabase.admin
        .from('forum_threads')
        .update({ likes_count: (thread.likes_count || 0) + 1 })
        .eq('id', id);
    }

    const { data: updated } = await this.supabase.admin
      .from('forum_threads')
      .select('*')
      .eq('id', id)
      .single();
    const [hydrated] = await this.hydrateThreads([updated], user.id);
    return { success: true, data: hydrated };
  }

  @Post('threads/:id/bookmark')
  @UseGuards(SupabaseAuthGuard)
  async toggleBookmark(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    const { data: existing } = await this.supabase.admin
      .from('forum_bookmarks')
      .select('thread_id')
      .eq('thread_id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      await this.supabase.admin
        .from('forum_bookmarks')
        .delete()
        .eq('thread_id', id)
        .eq('user_id', user.id);
    } else {
      await this.supabase.admin
        .from('forum_bookmarks')
        .insert({ thread_id: id, user_id: user.id });
    }

    const { data: updated } = await this.supabase.admin
      .from('forum_threads')
      .select('*')
      .eq('id', id)
      .single();
    const [hydrated] = await this.hydrateThreads([updated], user.id);
    return { success: true, data: hydrated };
  }

  @Post('threads/:id/poll-vote')
  @UseGuards(SupabaseAuthGuard)
  async votePoll(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('optionId') optionId: string,
  ) {
    const { data: prev } = await this.supabase.admin
      .from('forum_poll_votes')
      .select('option_id')
      .eq('thread_id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (prev?.option_id) {
      const { data: prevOpt } = await this.supabase.admin
        .from('forum_poll_options')
        .select('votes')
        .eq('id', prev.option_id)
        .single();
      await this.supabase.admin
        .from('forum_poll_options')
        .update({ votes: Math.max(0, (prevOpt?.votes || 0) - 1) })
        .eq('id', prev.option_id);
      await this.supabase.admin
        .from('forum_poll_votes')
        .delete()
        .eq('thread_id', id)
        .eq('user_id', user.id);
    }

    if (prev?.option_id !== optionId) {
      const { data: nextOpt } = await this.supabase.admin
        .from('forum_poll_options')
        .select('votes')
        .eq('id', optionId)
        .single();
      await this.supabase.admin
        .from('forum_poll_options')
        .update({ votes: (nextOpt?.votes || 0) + 1 })
        .eq('id', optionId);
      await this.supabase.admin
        .from('forum_poll_votes')
        .insert({ thread_id: id, user_id: user.id, option_id: optionId });
    }

    const { data: updated } = await this.supabase.admin
      .from('forum_threads')
      .select('*')
      .eq('id', id)
      .single();
    const [hydrated] = await this.hydrateThreads([updated], user.id);
    return { success: true, data: hydrated };
  }

  @Post('threads/:id/comments')
  @UseGuards(SupabaseAuthGuard)
  async addComment(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('content') content: string,
  ) {
    if (!content?.trim()) throw new BadRequestException('Komentar tidak boleh kosong.');

    const { data: profile } = await this.supabase.admin
      .from('profiles')
      .select('name, role')
      .eq('id', user.id)
      .single();

    await this.supabase.admin.from('forum_comments').insert({
      thread_id: id,
      user_id: user.id,
      author_name: profile?.name || 'Pengguna',
      author_role: profile?.role === 'pemilik_umkm' ? 'PEMILIK' : 'CALON PEMILIK',
      content: content.trim(),
    });

    const { count } = await this.supabase.admin
      .from('forum_comments')
      .select('*', { count: 'exact', head: true })
      .eq('thread_id', id);

    await this.supabase.admin
      .from('forum_threads')
      .update({ comments_count: count || 0 })
      .eq('id', id);

    return this.getThread(user, id);
  }
}
