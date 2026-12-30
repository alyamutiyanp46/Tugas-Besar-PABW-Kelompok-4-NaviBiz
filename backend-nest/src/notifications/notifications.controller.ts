import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { AuthUser, CurrentUser, SupabaseAuthGuard } from '../common/auth.guard';

@Controller('notifications')
@UseGuards(SupabaseAuthGuard)
export class NotificationsController {
  constructor(private readonly supabase: SupabaseService) {}

  @Get()
  async list(@CurrentUser() user: AuthUser) {
    const { data } = await this.supabase.admin
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);

    return {
      success: true,
      data: (data || []).map((n: any) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        time: new Date(n.created_at).toLocaleString('id-ID'),
        read: Boolean(n.read),
      })),
    };
  }

  @Post('read-all')
  async readAll(@CurrentUser() user: AuthUser) {
    await this.supabase.admin
      .from('notifications')
      .update({ read: true })
      .eq('user_id', user.id);

    return this.list(user);
  }
}
