import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { SupabaseService } from '../../common/supabase/supabase.service';

const ALLOWED_CATEGORIES = ['Tips Bisnis', 'Kuliner', 'Fashion', 'Jasa', 'Kerajinan', 'Umum'];

@Injectable()
export class ForumService {
  constructor(private readonly supabase: SupabaseService) {}

  private async profile(user: any) {
    const { data, error } = await this.supabase.adminClient().from('profiles').select('id,name').eq('id', user.id).single();
    if (error || !data) throw new NotFoundException('Profil pengguna tidak ditemukan.');
    return data;
  }

  private async encodeImage(userId: string, input: unknown): Promise<string | null> {
    if (!input) return null;
    if (typeof input !== 'string') throw new BadRequestException('Format foto posting tidak valid.');
    const match = input.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) throw new BadRequestException('Foto harus JPG, PNG, WebP, atau GIF.');
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 2 * 1024 * 1024) throw new BadRequestException('Ukuran foto maksimal 2 MB.');
    const extension = match[1] === 'image/jpeg' ? 'jpg' : match[1].split('/')[1];
    const bucket = process.env.FORUM_STORAGE_BUCKET ?? 'forum-images';
    const path = `${userId}/${randomUUID()}.${extension}`;
    const { error } = await this.supabase.adminClient().storage.from(bucket).upload(path, buffer, { contentType: match[1], upsert: false });
    if (error) throw new BadRequestException(`Foto posting gagal diunggah: ${error.message}`);
    return this.supabase.adminClient().storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }

  async list(user: any) {
    const { data, error } = await this.supabase.adminClient().from('forum_posts').select('*').order('created_at', { ascending: false }).limit(100);
    if (error) throw new BadRequestException(error.message);
    const ids = (data ?? []).map((post) => post.id);
    const { data: likedRows, error: likesError } = ids.length
      ? await this.supabase.adminClient().from('forum_post_likes').select('post_id').eq('user_id', user.id).in('post_id', ids)
      : { data: [], error: null };
    if (likesError) throw new BadRequestException(likesError.message);
    const liked = new Set((likedRows ?? []).map((row) => row.post_id));
    return (data ?? []).map((post) => ({ ...post, author: post.author_name, body: post.body, image: post.image_url, tags: (post.tags ?? []).join(','), likes: post.like_count, liked: liked.has(post.id) }));
  }

  async find(user: any, id: string) {
    const { data, error } = await this.supabase.adminClient().from('forum_posts').select('*').eq('id', id).maybeSingle();
    if (error) throw new BadRequestException(error.message);
    if (!data) throw new NotFoundException('Postingan tidak ditemukan.');
    const { data: like } = await this.supabase.adminClient().from('forum_post_likes').select('post_id').eq('post_id', id).eq('user_id', user.id).maybeSingle();
    return { ...data, author: data.author_name, image: data.image_url, tags: (data.tags ?? []).join(','), likes: data.like_count, liked: Boolean(like) };
  }

  async create(user: any, input: Record<string, any>) {
    const body = String(input.content ?? input.body ?? '').trim();
    if (!body || body.length > 500) throw new BadRequestException('Isi posting wajib diisi dan maksimal 500 karakter.');
    const category = String(input.category ?? 'Umum').trim();
    if (!ALLOWED_CATEGORIES.includes(category)) throw new BadRequestException('Kategori posting tidak valid.');
    const profile = await this.profile(user);
    const imageUrl = await this.encodeImage(user.id, input.image);
    const tags = String(input.tags ?? '').split(',').map((tag) => tag.trim()).filter(Boolean).slice(0, 10);
    const { data, error } = await this.supabase.adminClient().from('forum_posts').insert({
      author_user_id: user.id, author_name: profile.name, category, body, tags, image_url: imageUrl,
    }).select('*').single();
    if (error) throw new BadRequestException(error.message);
    return { ...data, author: data.author_name, image: data.image_url, tags: (data.tags ?? []).join(','), likes: data.like_count, liked: false };
  }

  async setLike(user: any, id: string, liked: boolean) {
    const { data: post, error: postError } = await this.supabase.adminClient().from('forum_posts').select('id').eq('id', id).maybeSingle();
    if (postError) throw new BadRequestException(postError.message);
    if (!post) throw new NotFoundException('Postingan tidak ditemukan.');
    const query = this.supabase.adminClient().from('forum_post_likes');
    const result = liked
      ? await query.upsert({ post_id: id, user_id: user.id }, { onConflict: 'post_id,user_id', ignoreDuplicates: true })
      : await query.delete().eq('post_id', id).eq('user_id', user.id);
    if (result.error) throw new BadRequestException(result.error.message);
    const { count, error } = await this.supabase.adminClient().from('forum_post_likes').select('*', { count: 'exact', head: true }).eq('post_id', id);
    if (error) throw new BadRequestException(error.message);
    const { error: updateError } = await this.supabase.adminClient().from('forum_posts').update({ like_count: count ?? 0 }).eq('id', id);
    if (updateError) throw new BadRequestException(updateError.message);
    return { id, likes: count ?? 0, liked };
  }
}
