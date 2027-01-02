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

const SHARED_SCHEMA = 'public';
const ALLOWED_CATEGORIES = ['Tips Bisnis', 'Kuliner', 'Fashion', 'Jasa', 'Kerajinan', 'Umum'];

@Controller('forum')
export class ForumController {
  constructor(private readonly supabase: SupabaseService) {}

  private shared() {
    return this.supabase.admin.schema(SHARED_SCHEMA);
  }

  private isOwnerRole(role: unknown): boolean {
    const value = String(role || '').toLowerCase();
    return value === 'pemilik_umkm' || value === 'pemilik' || value === 'umkm';
  }

  /** Ambil identitas penulis lintas schema: Calon dulu, lalu Pemilik UMKM. */
  private async resolveAuthor(userId: string, fallbackName?: string) {
    let name = '';
    let role = '';
    let business = '';

    const { data: calonProfile } = await this.supabase.admin
      .from('profiles')
      .select('name, role')
      .eq('id', userId)
      .maybeSingle();
    if (calonProfile) {
      name = calonProfile.name || '';
      role = calonProfile.role || '';
      const { data: bplan } = await this.supabase.admin
        .from('business_plans')
        .select('nama_usaha')
        .eq('user_id', userId)
        .maybeSingle();
      business = bplan?.nama_usaha || '';
    }

    if (!name || !role) {
      const { data: pemilikProfile } = await this.supabase.admin
        .schema('pemilik')
        .from('profiles')
        .select('name, role')
        .eq('id', userId)
        .maybeSingle();
      if (pemilikProfile) {
        name = name || pemilikProfile.name || '';
        role = role || pemilikProfile.role || '';
        const { data: store } = await this.supabase.admin
          .schema('pemilik')
          .from('stores')
          .select('store_name')
          .eq('owner_user_id', userId)
          .maybeSingle();
        business = business || store?.store_name || '';
      }
    }

    const owner = this.isOwnerRole(role);
    return {
      name: name || fallbackName || 'Pengguna',
      business: business || (owner ? 'Pemilik UMKM' : 'Calon Wirausaha'),
      roleBadge: owner ? 'PEMILIK' : 'CALON PEMILIK',
    };
  }

  private async hydrateThreads(rows: any[], currentUserId?: string) {
    if (!rows.length) return [];
    const ids = rows.map((r) => r.id);
    const shared = this.shared();

    const [pollsRes, likesRes, bookmarksRes, votesRes] = await Promise.all([
      shared.from('forum_poll_options').select('*').in('post_id', ids),
      currentUserId
        ? shared
            .from('forum_likes')
            .select('post_id')
            .eq('user_id', currentUserId)
            .in('post_id', ids)
        : Promise.resolve({ data: [] }),
      currentUserId
        ? shared
            .from('forum_bookmarks')
            .select('post_id')
            .eq('user_id', currentUserId)
            .in('post_id', ids)
        : Promise.resolve({ data: [] }),
      currentUserId
        ? shared
            .from('forum_poll_votes')
            .select('post_id, option_id')
            .eq('user_id', currentUserId)
            .in('post_id', ids)
        : Promise.resolve({ data: [] }),
    ]);

    const likedSet = new Set((likesRes.data || []).map((x: any) => x.post_id));
    const bookmarkedSet = new Set((bookmarksRes.data || []).map((x: any) => x.post_id));
    const voteMap = new Map<string, string>();
    (votesRes.data || []).forEach((v: any) => voteMap.set(v.post_id, v.option_id));

    return rows.map((t) => {
      const pollOptions = (pollsRes.data || [])
        .filter((o: any) => o.post_id === t.id)
        .map((o: any) => ({ id: o.id, label: o.label, votes: o.votes }));

      return {
        id: t.id,
        userId: t.author_user_id,
        authorName: t.author_name,
        authorBusiness: t.author_business,
        roleBadge: t.author_role,
        category: t.category,
        content: t.content,
        tags: t.tags || [],
        mediaUrls: t.media_urls || [],
        linkUrl: t.link_url || null,
        pollOptions: pollOptions.length > 0 ? pollOptions : null,
        userVotedOptionId: voteMap.get(t.id) || null,
        likesCount: t.like_count || 0,
        isLiked: likedSet.has(t.id),
        isBookmarked: bookmarkedSet.has(t.id),
        commentsCount: t.comments_count || 0,
        createdAt: new Date(t.created_at).toLocaleString('id-ID'),
        createdAtIso: t.created_at,
      };
    });
  }

  private async requirePost(id: string) {
    const { data: row } = await this.shared()
      .from('forum_posts')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (!row) throw new NotFoundException('Postingan tidak ditemukan.');
    return row;
  }

  private async refreshLikeCount(id: string) {
    const { count } = await this.shared()
      .from('forum_likes')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', id);
    await this.shared()
      .from('forum_posts')
      .update({ like_count: count ?? 0 })
      .eq('id', id);
    return count ?? 0;
  }

  private async refreshCommentCount(id: string) {
    const { count } = await this.shared()
      .from('forum_comments')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', id);
    await this.shared()
      .from('forum_posts')
      .update({ comments_count: count ?? 0, updated_at: new Date().toISOString() })
      .eq('id', id);
    return count ?? 0;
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

    let query = this.shared().from('forum_posts').select('*', { count: 'exact' });
    if (category && category !== 'Umum') query = query.eq('category', category);
    if (tab === 'Untukmu') query = query.in('category', ['Kuliner', 'Umum', 'Tips Bisnis']);
    if (search.trim()) {
      const q = search.trim();
      query = query.or(`content.ilike.%${q}%,author_name.ilike.%${q}%`);
    }

    query =
      tab === 'Terpopuler'
        ? query.order('like_count', { ascending: false })
        : query.order('created_at', { ascending: false });

    const { data, count, error } = await query.range(from, to);
    if (error) throw new BadRequestException(error.message);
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
    const row = await this.requirePost(id);
    const [thread] = await this.hydrateThreads([row], user?.id);
    const { data: comments } = await this.shared()
      .from('forum_comments')
      .select('*')
      .eq('post_id', id)
      .order('created_at', { ascending: true });

    return {
      success: true,
      data: {
        ...thread,
        comments: (comments || []).map((c: any) => ({
          id: c.id,
          threadId: c.post_id,
          userId: c.user_id,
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
    const content = String(body?.content || '').trim();
    const category = String(body?.category || 'Umum').trim();
    const linkUrl = String(body?.linkUrl || '').trim() || null;
    const safeCategory = ALLOWED_CATEGORIES.includes(category) ? category : 'Umum';

    if (!content && files.length === 0) {
      throw new BadRequestException('Isi postingan atau gambar wajib diisi.');
    }
    if (content.length > 500) {
      throw new BadRequestException('Isi postingan maksimal 500 karakter.');
    }

    const mediaUrls: string[] = [];
    for (const file of files) {
      const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${user.id}/${Date.now()}_${safeName}`;
      const bucket = process.env.FORUM_STORAGE_BUCKET || 'forum-media';
      const { error } = await this.supabase.admin.storage
        .from(bucket)
        .upload(path, file.buffer, { contentType: file.mimetype });
      if (!error) {
        const { data: pub } = this.supabase.admin.storage.from(bucket).getPublicUrl(path);
        if (pub?.publicUrl) mediaUrls.push(pub.publicUrl);
      }
    }

    const author = await this.resolveAuthor(user.id);
    const tags = [`#${safeCategory.replace(/\s+/g, '')}`];

    const { data: created, error: insErr } = await this.shared()
      .from('forum_posts')
      .insert({
        author_user_id: user.id,
        author_name: author.name,
        author_business: author.business,
        author_role: author.roleBadge,
        category: safeCategory,
        content,
        tags,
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
      const valid = (Array.isArray(opts) ? opts : []).map((l) => String(l).trim()).filter(Boolean);
      if (valid.length >= 2) {
        await this.shared()
          .from('forum_poll_options')
          .insert(valid.map((label) => ({ post_id: created.id, label, votes: 0 })));
      }
    }

    const [hydrated] = await this.hydrateThreads([created], user.id);
    return { success: true, data: hydrated };
  }

  @Delete('threads/:id')
  @UseGuards(SupabaseAuthGuard)
  async deleteThread(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    const row = await this.requirePost(id);
    if (row.author_user_id !== user.id) {
      throw new ForbiddenException('Kamu tidak berhak menghapus postingan ini.');
    }

    await this.shared().from('forum_posts').delete().eq('id', id);
    return { success: true, data: true };
  }

  @Post('threads/:id/like')
  @UseGuards(SupabaseAuthGuard)
  async toggleLike(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    await this.requirePost(id);
    const { data: existing } = await this.shared()
      .from('forum_likes')
      .select('post_id')
      .eq('post_id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      await this.shared().from('forum_likes').delete().eq('post_id', id).eq('user_id', user.id);
    } else {
      await this.shared().from('forum_likes').insert({ post_id: id, user_id: user.id });
    }
    await this.refreshLikeCount(id);

    const updated = await this.requirePost(id);
    const [hydrated] = await this.hydrateThreads([updated], user.id);
    return { success: true, data: hydrated };
  }

  @Post('threads/:id/bookmark')
  @UseGuards(SupabaseAuthGuard)
  async toggleBookmark(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    await this.requirePost(id);
    const { data: existing } = await this.shared()
      .from('forum_bookmarks')
      .select('post_id')
      .eq('post_id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      await this.shared().from('forum_bookmarks').delete().eq('post_id', id).eq('user_id', user.id);
    } else {
      await this.shared().from('forum_bookmarks').insert({ post_id: id, user_id: user.id });
    }

    const updated = await this.requirePost(id);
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
    await this.requirePost(id);
    if (!optionId) throw new BadRequestException('Pilihan poll tidak valid.');

    const { data: option } = await this.shared()
      .from('forum_poll_options')
      .select('id')
      .eq('id', optionId)
      .eq('post_id', id)
      .maybeSingle();
    if (!option) throw new BadRequestException('Pilihan poll tidak ditemukan.');

    const { data: prev } = await this.shared()
      .from('forum_poll_votes')
      .select('option_id')
      .eq('post_id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (prev?.option_id === optionId) {
      // Pilihan sama: batalkan suara.
      await this.shared().from('forum_poll_votes').delete().eq('post_id', id).eq('user_id', user.id);
    } else {
      await this.shared()
        .from('forum_poll_votes')
        .upsert(
          { post_id: id, user_id: user.id, option_id: optionId },
          { onConflict: 'post_id,user_id' },
        );
    }

    const affected = new Set<string>([optionId]);
    if (prev?.option_id) affected.add(prev.option_id);
    for (const optId of affected) {
      const { count } = await this.shared()
        .from('forum_poll_votes')
        .select('*', { count: 'exact', head: true })
        .eq('option_id', optId);
      await this.shared().from('forum_poll_options').update({ votes: count ?? 0 }).eq('id', optId);
    }

    const updated = await this.requirePost(id);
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
    const text = String(content || '').trim();
    if (!text) throw new BadRequestException('Komentar tidak boleh kosong.');
    if (text.length > 1000) throw new BadRequestException('Komentar maksimal 1000 karakter.');
    await this.requirePost(id);

    const author = await this.resolveAuthor(user.id);
    const { error } = await this.shared().from('forum_comments').insert({
      post_id: id,
      user_id: user.id,
      author_name: author.name,
      author_role: author.roleBadge,
      content: text,
    });
    if (error) throw new BadRequestException(error.message);

    await this.refreshCommentCount(id);
    return this.getThread(user, id);
  }
}
