import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { SupabaseService } from '../../common/supabase/supabase.service';

const ALLOWED_CATEGORIES = ['Tips Bisnis', 'Kuliner', 'Fashion', 'Jasa', 'Kerajinan', 'Umum'];

@Injectable()
export class ForumService {
  constructor(private readonly supabase: SupabaseService) {}

  private shared() {
    return this.supabase.adminClient().schema('public');
  }

  private async profile(user: any) {
    const { data, error } = await this.supabase.adminClient()
      .from('profiles')
      .select('id,name,role')
      .eq('id', user.id)
      .maybeSingle();
    if (error || !data) throw new NotFoundException('Profil pengguna tidak ditemukan.');
    return data;
  }

  private async resolveAuthor(user: any) {
    const profile = await this.profile(user);
    const { data: store } = await this.supabase.adminClient()
      .from('stores')
      .select('store_name')
      .eq('owner_user_id', user.id)
      .maybeSingle();
    const role = String(profile.role || '').toLowerCase();
    const owner = role === 'pemilik_umkm' || role === 'pemilik' || role === 'umkm';
    return {
      name: profile.name || user.name || 'Pemilik UMKM',
      business: store?.store_name || 'Pemilik UMKM',
      roleBadge: owner ? 'PEMILIK' : 'CALON PEMILIK',
    };
  }

  private async encodeImage(userId: string, input: unknown): Promise<string | null> {
    if (!input) return null;
    if (typeof input !== 'string') throw new BadRequestException('Format foto posting tidak valid.');
    if (/^https?:\/\//i.test(input)) return input;
    const match = input.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) throw new BadRequestException('Foto harus JPG, PNG, WebP, atau GIF.');
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 2 * 1024 * 1024) throw new BadRequestException('Ukuran foto maksimal 2 MB.');
    const extension = match[1] === 'image/jpeg' ? 'jpg' : match[1].split('/')[1];
    const bucket = process.env.FORUM_STORAGE_BUCKET || 'forum-images';
    const path = `${userId}/${randomUUID()}.${extension}`;
    const { error } = await this.supabase.adminClient().storage
      .from(bucket)
      .upload(path, buffer, { contentType: match[1], upsert: false });
    if (error) throw new BadRequestException(`Foto posting gagal diunggah: ${error.message}`);
    return this.supabase.adminClient().storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }

  private async hydrate(rows: any[], currentUserId: string) {
    if (!rows.length) return [];
    const ids = rows.map((row) => row.id);
    const shared = this.shared();

    const [pollsRes, likesRes, bookmarksRes, votesRes] = await Promise.all([
      shared.from('forum_poll_options').select('*').in('post_id', ids),
      shared.from('forum_likes').select('post_id').eq('user_id', currentUserId).in('post_id', ids),
      shared.from('forum_bookmarks').select('post_id').eq('user_id', currentUserId).in('post_id', ids),
      shared.from('forum_poll_votes').select('post_id, option_id').eq('user_id', currentUserId).in('post_id', ids),
    ]);

    const likedSet = new Set((likesRes.data || []).map((row: any) => row.post_id));
    const bookmarkedSet = new Set((bookmarksRes.data || []).map((row: any) => row.post_id));
    const voteMap = new Map<string, string>();
    (votesRes.data || []).forEach((row: any) => voteMap.set(row.post_id, row.option_id));

    return rows.map((post) => {
      const pollOptions = (pollsRes.data || [])
        .filter((option: any) => option.post_id === post.id)
        .map((option: any) => ({ id: option.id, label: option.label, votes: option.votes }));
      const mapped = {
        id: post.id,
        userId: post.author_user_id,
        authorName: post.author_name,
        authorBusiness: post.author_business,
        roleBadge: post.author_role,
        category: post.category,
        content: post.content,
        tags: post.tags || [],
        mediaUrls: post.media_urls || [],
        linkUrl: post.link_url || null,
        pollOptions: pollOptions.length > 0 ? pollOptions : null,
        userVotedOptionId: voteMap.get(post.id) || null,
        likesCount: post.like_count || 0,
        isLiked: likedSet.has(post.id),
        isBookmarked: bookmarkedSet.has(post.id),
        commentsCount: post.comments_count || 0,
        createdAt: new Date(post.created_at).toLocaleString('id-ID'),
        createdAtIso: post.created_at,
        // Alias lama agar komponen yang belum dimigrasi tetap membaca nilai benar.
        author: post.author_name,
        business: post.author_business,
        likes: post.like_count || 0,
        liked: likedSet.has(post.id),
        saved: bookmarkedSet.has(post.id),
      };
      return mapped;
    });
  }

  private async requirePost(id: string) {
    const { data, error } = await this.shared().from('forum_posts').select('*').eq('id', id).maybeSingle();
    if (error) throw new BadRequestException(error.message);
    if (!data) throw new NotFoundException('Postingan tidak ditemukan.');
    return data;
  }

  private async refreshLikeCount(id: string) {
    const { count, error } = await this.shared()
      .from('forum_likes')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', id);
    if (error) throw new BadRequestException(error.message);
    await this.shared().from('forum_posts').update({ like_count: count ?? 0 }).eq('id', id);
    return count ?? 0;
  }

  private async refreshCommentCount(id: string) {
    const { count, error } = await this.shared()
      .from('forum_comments')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', id);
    if (error) throw new BadRequestException(error.message);
    await this.shared()
      .from('forum_posts')
      .update({ comments_count: count ?? 0, updated_at: new Date().toISOString() })
      .eq('id', id);
    return count ?? 0;
  }

  async list(user: any) {
    const { data, error } = await this.shared()
      .from('forum_posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw new BadRequestException(error.message);
    return this.hydrate(data ?? [], user.id);
  }

  async find(user: any, id: string) {
    const post = await this.requirePost(id);
    const [thread] = await this.hydrate([post], user.id);
    const { data: comments, error } = await this.shared()
      .from('forum_comments')
      .select('*')
      .eq('post_id', id)
      .order('created_at', { ascending: true });
    if (error) throw new BadRequestException(error.message);
    return {
      ...thread,
      comments: (comments || []).map((comment: any) => ({
        id: comment.id,
        threadId: comment.post_id,
        userId: comment.user_id,
        authorName: comment.author_name,
        authorRole: comment.author_role,
        content: comment.content,
        createdAt: new Date(comment.created_at).toLocaleString('id-ID'),
      })),
    };
  }

  async create(user: any, input: Record<string, any>) {
    const content = String(input.content ?? input.body ?? '').trim();
    if (content.length > 500) throw new BadRequestException('Isi postingan maksimal 500 karakter.');
    const category = String(input.category ?? 'Umum').trim();
    if (!ALLOWED_CATEGORIES.includes(category)) throw new BadRequestException('Kategori posting tidak valid.');

    let mediaUrls: string[] = Array.isArray(input.mediaUrls)
      ? input.mediaUrls.map((value: unknown) => String(value)).filter(Boolean)
      : [];
    if (input.image) {
      const uploaded = await this.encodeImage(user.id, input.image);
      if (uploaded) mediaUrls = [uploaded, ...mediaUrls];
    }
    if (!content && mediaUrls.length === 0) {
      throw new BadRequestException('Isi postingan atau gambar wajib diisi.');
    }

    const rawTags = input.tags;
    let tags: string[] = [];
    if (Array.isArray(rawTags)) {
      tags = rawTags.map((tag) => String(tag).trim()).filter(Boolean);
    } else if (typeof rawTags === 'string') {
      tags = rawTags.split(',').map((tag) => tag.trim()).filter(Boolean);
    }
    tags = tags.slice(0, 10).map((tag) => (tag.startsWith('#') ? tag : `#${tag}`));

    const linkUrl = String(input.linkUrl ?? '').trim() || null;
    const author = await this.resolveAuthor(user);
    const { data, error } = await this.shared()
      .from('forum_posts')
      .insert({
        author_user_id: user.id,
        author_name: author.name,
        author_business: author.business,
        author_role: author.roleBadge,
        category,
        content,
        tags,
        media_urls: mediaUrls,
        link_url: linkUrl,
      })
      .select('*')
      .single();
    if (error) throw new BadRequestException(error.message);

    if (input.pollOptions) {
      let options: unknown = input.pollOptions;
      if (typeof options === 'string') {
        try {
          options = JSON.parse(options);
        } catch {
          options = [];
        }
      }
      const valid = (Array.isArray(options) ? options : [])
        .map((label) => String(label).trim())
        .filter(Boolean);
      if (valid.length >= 2) {
        await this.shared()
          .from('forum_poll_options')
          .insert(valid.map((label) => ({ post_id: data.id, label, votes: 0 })));
      }
    }

    const [hydrated] = await this.hydrate([data], user.id);
    return hydrated;
  }

  async setLike(user: any, id: string, liked: boolean) {
    await this.requirePost(id);
    const shared = this.shared();
    const result = liked
      ? await shared
          .from('forum_likes')
          .upsert({ post_id: id, user_id: user.id }, { onConflict: 'post_id,user_id', ignoreDuplicates: true })
      : await shared.from('forum_likes').delete().eq('post_id', id).eq('user_id', user.id);
    if (result.error) throw new BadRequestException(result.error.message);
    const count = await this.refreshLikeCount(id);
    const updated = await this.requirePost(id);
    const [hydrated] = await this.hydrate([updated], user.id);
    return { ...hydrated, likes_count: count };
  }

  async toggleBookmark(user: any, id: string) {
    await this.requirePost(id);
    const shared = this.shared();
    const { data: existing } = await shared
      .from('forum_bookmarks')
      .select('post_id')
      .eq('post_id', id)
      .eq('user_id', user.id)
      .maybeSingle();
    if (existing) {
      await shared.from('forum_bookmarks').delete().eq('post_id', id).eq('user_id', user.id);
    } else {
      await shared.from('forum_bookmarks').insert({ post_id: id, user_id: user.id });
    }
    const updated = await this.requirePost(id);
    const [hydrated] = await this.hydrate([updated], user.id);
    return hydrated;
  }

  async votePoll(user: any, id: string, optionId: string) {
    await this.requirePost(id);
    if (!optionId) throw new BadRequestException('Pilihan poll tidak valid.');
    const shared = this.shared();
    const { data: option } = await shared
      .from('forum_poll_options')
      .select('id')
      .eq('id', optionId)
      .eq('post_id', id)
      .maybeSingle();
    if (!option) throw new BadRequestException('Pilihan poll tidak ditemukan.');

    const { data: prev } = await shared
      .from('forum_poll_votes')
      .select('option_id')
      .eq('post_id', id)
      .eq('user_id', user.id)
      .maybeSingle();
    if (prev?.option_id === optionId) {
      await shared.from('forum_poll_votes').delete().eq('post_id', id).eq('user_id', user.id);
    } else {
      await shared
        .from('forum_poll_votes')
        .upsert({ post_id: id, user_id: user.id, option_id: optionId }, { onConflict: 'post_id,user_id' });
    }
    const affected = new Set<string>([optionId]);
    if (prev?.option_id) affected.add(prev.option_id);
    for (const optId of affected) {
      const { count } = await shared
        .from('forum_poll_votes')
        .select('*', { count: 'exact', head: true })
        .eq('option_id', optId);
      await shared.from('forum_poll_options').update({ votes: count ?? 0 }).eq('id', optId);
    }
    const updated = await this.requirePost(id);
    const [hydrated] = await this.hydrate([updated], user.id);
    return hydrated;
  }

  async comments(user: any, id: string) {
    const detail = await this.find(user, id);
    return detail.comments;
  }

  async addComment(user: any, id: string, contentInput: unknown) {
    const content = String(contentInput ?? '').trim();
    if (!content) throw new BadRequestException('Komentar tidak boleh kosong.');
    if (content.length > 1000) throw new BadRequestException('Komentar maksimal 1000 karakter.');
    await this.requirePost(id);
    const author = await this.resolveAuthor(user);
    const { error } = await this.shared().from('forum_comments').insert({
      post_id: id,
      user_id: user.id,
      author_name: author.name,
      author_role: author.roleBadge,
      content,
    });
    if (error) throw new BadRequestException(error.message);
    await this.refreshCommentCount(id);
    return this.find(user, id);
  }

  async remove(user: any, id: string) {
    const post = await this.requirePost(id);
    if (post.author_user_id !== user.id) {
      throw new ForbiddenException('Kamu tidak berhak menghapus postingan ini.');
    }
    const { error } = await this.shared().from('forum_posts').delete().eq('id', id);
    if (error) throw new BadRequestException(error.message);
    return true;
  }
}
