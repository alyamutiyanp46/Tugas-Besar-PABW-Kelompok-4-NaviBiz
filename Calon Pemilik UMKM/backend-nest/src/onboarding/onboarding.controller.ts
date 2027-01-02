import { Body, Controller, Get, InternalServerErrorException, Post, UseGuards } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { AuthUser, CurrentUser, SupabaseAuthGuard } from '../common/auth.guard';
import { DEFAULT_IDE_VALIDASI, DEFAULT_LEGAL_DOCS, DEFAULT_MODAL_DATA, DEFAULT_PERSIAPAN_BUKA, QUIZ_QUESTIONS } from '../common/defaults';
import { CATALOG, recommend } from './recommendation';
import { personalize } from './personalize';

@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly supabase: SupabaseService) {}

  private async resetRoadmapToStage1(userId: string) {
    const updated_at = new Date().toISOString();
    await this.supabase.admin.from('roadmap_progress').upsert(
      {
        user_id: userId,
        current_stage: 1,
        completion_pct: 0,
        completed_stages: [],
        updated_at,
      },
      { onConflict: 'user_id' },
    );
  }

  private async syncStages(userId: string, answers: any, biz: { name: string; sector: string }) {
    const p = personalize(answers, biz);
    const updated_at = new Date().toISOString();
    const results = await Promise.all([
      this.supabase.admin.from('ide_validasi').upsert({ user_id: userId, data: p.ide, updated_at }, { onConflict: 'user_id' }),
      this.supabase.admin.from('modal_plans').upsert({ user_id: userId, data: p.modal, updated_at }, { onConflict: 'user_id' }),
      this.supabase.admin.from('persiapan_buka').upsert({ user_id: userId, data: p.persiapan, updated_at }, { onConflict: 'user_id' }),
      this.supabase.admin.from('business_plans').update({ ...p.plan, updated_at }).eq('user_id', userId),
    ]);
    const failed = results.find((r) => r.error);
    if (failed?.error) throw new InternalServerErrorException(failed.error.message);
  }

  @Get('quiz/questions')
  getQuestions() {
    return { success: true, data: QUIZ_QUESTIONS };
  }

  @Post('quiz/reset')
  @UseGuards(SupabaseAuthGuard)
  async resetQuiz(@CurrentUser() user: AuthUser) {
    const updated_at = new Date().toISOString();
    const { data: profile } = await this.supabase.admin
      .from('profiles')
      .select('name')
      .eq('id', user.id)
      .maybeSingle();
    const ownerName = profile?.name || 'Pengguna';

    await this.supabase.admin.from('legal_documents').delete().eq('user_id', user.id);

    const results = await Promise.all([
      this.supabase.admin.from('quiz_answers').delete().eq('user_id', user.id),
      this.supabase.admin
        .from('profiles')
        .update({ has_completed_quiz: false, updated_at })
        .eq('id', user.id),
      this.supabase.admin.from('roadmap_progress').upsert(
        {
          user_id: user.id,
          current_stage: 1,
          completion_pct: 0,
          completed_stages: [],
          updated_at,
        },
        { onConflict: 'user_id' },
      ),
      this.supabase.admin.from('ide_validasi').upsert(
        { user_id: user.id, data: DEFAULT_IDE_VALIDASI, updated_at },
        { onConflict: 'user_id' },
      ),
      this.supabase.admin.from('modal_plans').upsert(
        { user_id: user.id, data: DEFAULT_MODAL_DATA, updated_at },
        { onConflict: 'user_id' },
      ),
      this.supabase.admin.from('business_plans').upsert(
        {
          user_id: user.id,
          nama_usaha: `Usaha ${ownerName.split(' ')[0]}`,
          tagline: '',
          pemilik_name: ownerName,
          kategori_bisnis: 'Kuliner',
          target_pelanggan: '',
          cara_jual_catatan: '',
          operasional_catatan: '',
          modal_awal: 0,
          untung_per_bulan: 0,
          bep_bulan: 0,
          updated_at,
        },
        { onConflict: 'user_id' },
      ),
      this.supabase.admin
        .from('legal_documents')
        .insert(DEFAULT_LEGAL_DOCS.map((doc) => ({ ...doc, user_id: user.id }))),
      this.supabase.admin.from('persiapan_buka').upsert(
        { user_id: user.id, data: DEFAULT_PERSIAPAN_BUKA, updated_at },
        { onConflict: 'user_id' },
      ),
    ]);

    const failed = results.find((r) => r.error);
    if (failed?.error) throw new InternalServerErrorException(failed.error.message);

    return { success: true, data: { reset: true } };
  }

  @Post('quiz/submit')
  @UseGuards(SupabaseAuthGuard)
  async submitQuiz(@CurrentUser() user: AuthUser, @Body() body: any) {
    const answers = {
      bidangUsaha: body?.bidangUsaha || 'Kuliner',
      modalAwal: body?.modalAwal || 'Rp 1-5 Juta',
      pengalaman: body?.pengalaman || 'Belum Pernah Berbisnis',
      waktuLuang: body?.waktuLuang || '2-4 Jam per Hari',
      lokasiUsaha: body?.lokasiUsaha || 'Rumah',
    };

    await this.supabase.admin.from('quiz_answers').upsert({
      user_id: user.id,
      bidang_usaha: answers.bidangUsaha,
      modal_awal: answers.modalAwal,
      pengalaman: answers.pengalaman,
      waktu_luang: answers.waktuLuang,
      lokasi_usaha: answers.lokasiUsaha,
      updated_at: new Date().toISOString(),
    });

    await this.supabase.admin
      .from('profiles')
      .update({ has_completed_quiz: true, updated_at: new Date().toISOString() })
      .eq('id', user.id);

    // Setiap submit quiz baru, roadmap selalu dimulai ulang dari Tahap 1 (0%)
    await this.resetRoadmapToStage1(user.id);
    await this.supabase.admin.from('legal_documents').delete().eq('user_id', user.id);
    await this.supabase.admin
      .from('legal_documents')
      .insert(DEFAULT_LEGAL_DOCS.map((doc) => ({ ...doc, user_id: user.id })));

    const recs = recommend(answers);
    if (recs[0]) await this.syncStages(user.id, answers, recs[0]);

    return { success: true, data: recs };
  }

  @Post('recommendation/select')
  @UseGuards(SupabaseAuthGuard)
  async selectRecommendation(@CurrentUser() user: AuthUser, @Body() body: any) {
    const recommendationId = body?.recommendationId;
    await this.supabase.admin
      .from('quiz_answers')
      .update({ selected_recommendation_id: recommendationId })
      .eq('user_id', user.id);

    const rec = CATALOG.find((x) => x.id === recommendationId);

    const { data: q } = await this.supabase.admin.from('quiz_answers').select('*').eq('user_id', user.id).maybeSingle();
    if (q) {
      const answers = {
        bidangUsaha: q.bidang_usaha,
        modalAwal: q.modal_awal,
        pengalaman: q.pengalaman,
        waktuLuang: q.waktu_luang,
        lokasiUsaha: q.lokasi_usaha,
      };
      // id "custom" = bidang isian sendiri, tidak ada di CATALOG
      const biz = rec || { name: `Usaha ${q.bidang_usaha} Skala Kecil`, sector: q.bidang_usaha };
      await this.syncStages(user.id, answers, biz);
    }

    return { success: true, data: rec || { id: recommendationId } };
  }
}