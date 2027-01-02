import { Body, Controller, Get, InternalServerErrorException, ForbiddenException, Patch, Put, UseGuards } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { AuthUser, CurrentUser, SupabaseAuthGuard } from '../common/auth.guard';
import {
  DEFAULT_IDE_VALIDASI,
  DEFAULT_LEGAL_DOCS,
  DEFAULT_MODAL_DATA,
  DEFAULT_PERSIAPAN_BUKA,
} from '../common/defaults';
import { CATALOG, recommend } from '../onboarding/recommendation';
import { personalize } from '../onboarding/personalize';

function mapLegalRow(row: any) {
  return {
    key: row.doc_key,
    title: row.title,
    subtitle: row.subtitle,
    prioritas: row.prioritas,
    status: row.status,
    portalUrl: row.portal_url || '',
    portalLabel: row.portal_label || '',
    fileName: row.file_name || null,
    filePath: row.file_path || null,
    reviewNote: row.review_note || '',
    notes: row.notes || '',
    steps: row.steps || undefined,
  };
}

@Controller('roadmap')
@UseGuards(SupabaseAuthGuard)
export class RoadmapController {
  constructor(private readonly supabase: SupabaseService) {}

  /** Tahap 5 hanya terbuka jika NIB dan NPWP sudah disetujui pemda */
  private async assertLegalApproved(userId: string) {
    const { data, error } = await this.supabase.admin
      .from('legal_documents')
      .select('doc_key')
      .eq('user_id', userId)
      .eq('status', 'Disetujui')
      .in('doc_key', ['nib', 'npwp']);
    if (error) throw new InternalServerErrorException(error.message);
    if ((data?.length || 0) < 2) {
      throw new ForbiddenException('Tahap 5 terbuka setelah NIB dan NPWP disetujui pemda.');
    }
  }

  private async advanceStageInternal(userId: string, targetStage: number) {
    const { data: current } = await this.supabase.admin
      .from('roadmap_progress')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    const nextStage = Math.max(current?.current_stage || 1, Math.min(6, Number(targetStage) || 1));
    if (Number(targetStage) >= 5) await this.assertLegalApproved(userId);
    const completedCount = Math.min(5, Math.max(0, nextStage - 1));
    const completedStages = Array.from({ length: completedCount }, (_, i) => String(i + 1));
    const completionPct = Math.round((completedCount / 5) * 100);

    const { data: updated, error } = await this.supabase.admin
      .from('roadmap_progress')
      .upsert(
        {
          user_id: userId,
          current_stage: nextStage,
          completion_pct: completionPct,
          completed_stages: completedStages,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' },
      )
      .select('*')
      .maybeSingle();

    if (error || !updated) {
      throw new InternalServerErrorException(
        error?.message || 'Gagal menyimpan progres roadmap.',
      );
    }

    return {
      userId: updated.user_id,
      currentStage: updated.current_stage,
      completionPct: updated.completion_pct,
      completedStages: updated.completed_stages || [],
      updatedAt: updated.updated_at,
    };
  }

  /** Susun data Tahap 2 dari quiz dan usaha yang dipilih, lalu simpan. Null jika belum isi quiz. */
  private async modalFromQuiz(userId: string) {
    const { data: q, error } = await this.supabase.admin.from('quiz_answers').select('*').eq('user_id', userId).maybeSingle();
    if (error) throw new InternalServerErrorException(error.message);
    if (!q) return null;

    const answers = { bidangUsaha: q.bidang_usaha, modalAwal: q.modal_awal, waktuLuang: q.waktu_luang, lokasiUsaha: q.lokasi_usaha };
    const biz = CATALOG.find((x) => x.id === q.selected_recommendation_id) || recommend(answers)[0];
    if (!biz) return null;

    const { modal } = personalize(answers, biz);
    const { error: saveError } = await this.supabase.admin
      .from('modal_plans')
      .upsert({ user_id: userId, data: modal, updated_at: new Date().toISOString() });
    if (saveError) throw new InternalServerErrorException(saveError.message);
    return modal;
  }

  @Get()
  async getState(@CurrentUser() user: AuthUser) {
    const { data } = await this.supabase.admin
      .from('roadmap_progress')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!data) {
      return { success: true, data: await this.advanceStageInternal(user.id, 1) };
    }

    return {
      success: true,
      data: {
        userId: data.user_id,
        currentStage: data.current_stage,
        completionPct: data.completion_pct,
        completedStages: data.completed_stages || [],
        updatedAt: data.updated_at,
      },
    };
  }

  @Patch('stage')
  async patchStage(@CurrentUser() user: AuthUser, @Body() body: any) {
    const data = await this.advanceStageInternal(user.id, body?.currentStage || 1);
    return { success: true, data };
  }

  /* === TAHAP 1: IDE & VALIDASI === */
  @Get('stage-1')
  async getStage1(@CurrentUser() user: AuthUser) {
    const { data } = await this.supabase.admin
      .from('ide_validasi')
      .select('data')
      .eq('user_id', user.id)
      .maybeSingle();
    return { success: true, data: data?.data || DEFAULT_IDE_VALIDASI };
  }

  @Put('stage-1')
  async putStage1(@CurrentUser() user: AuthUser, @Body() body: any) {
    const { advance, ...payload } = body || {};
    await this.supabase.admin.from('ide_validasi').upsert({
      user_id: user.id,
      data: payload,
      updated_at: new Date().toISOString(),
    });
    if (advance) await this.advanceStageInternal(user.id, 2);
    return { success: true, data: payload };
  }

  /* === TAHAP 2: HITUNG MODAL === */
  @Get('stage-2')
  async getStage2(@CurrentUser() user: AuthUser) {
    const { data } = await this.supabase.admin
      .from('modal_plans')
      .select('data')
      .eq('user_id', user.id)
      .maybeSingle();
    // Data contoh bawaan (kompor, rice cooker) diganti sesuai quiz
    const isSample = !data?.data || data.data.equipment?.[0]?.name === DEFAULT_MODAL_DATA.equipment[0].name;
    const fromQuiz = isSample ? await this.modalFromQuiz(user.id) : null;
    return { success: true, data: fromQuiz || data?.data || DEFAULT_MODAL_DATA };
  }

  @Put('stage-2')
  async putStage2(@CurrentUser() user: AuthUser, @Body() body: any) {
    const { advance, ...payload } = body || {};
    await this.supabase.admin.from('modal_plans').upsert({
      user_id: user.id,
      data: payload,
      updated_at: new Date().toISOString(),
    });

    // Sinkronkan ringkasan modal ke Business Plan
    const alatTotal = (payload.equipment || [])
      .filter((e: any) => e.selected)
      .reduce((sum: number, e: any) => sum + Number(e.price || 0), 0);
    const untung = Number(payload.untungPerBulan || 0);
    const bep = untung > 0 ? Math.max(1, Math.ceil(alatTotal / untung)) : 0;

    await this.supabase.admin
      .from('business_plans')
      .update({
        modal_awal: alatTotal,
        untung_per_bulan: untung,
        bep_bulan: bep,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);

    if (advance) await this.advanceStageInternal(user.id, 3);
    return { success: true, data: payload };
  }

  /* === TAHAP 4: LEGAL & PERIZINAN === */
  @Get('stage-4')
  async getStage4(@CurrentUser() user: AuthUser) {
    let { data } = await this.supabase.admin
      .from('legal_documents')
      .select('*')
      .eq('user_id', user.id);

    if (!data || data.length === 0) {
      const seeded = DEFAULT_LEGAL_DOCS.map((d) => ({ ...d, user_id: user.id }));
      await this.supabase.admin.from('legal_documents').insert(seeded);
      const res = await this.supabase.admin
        .from('legal_documents')
        .select('*')
        .eq('user_id', user.id);
      data = res.data || [];
    }

    return { success: true, data: data.filter((d) => d.doc_key !== 'khusus').map(mapLegalRow) };
  }

  // Calon tidak bisa mengubah status dokumen lewat sini, hanya melanjutkan tahap
  @Put('stage-4')
  async putStage4(@CurrentUser() user: AuthUser, @Body() body: any) {
    if (body?.advance) await this.advanceStageInternal(user.id, 5);
    return this.getStage4(user);
  }

  /* === TAHAP 5: PERSIAPAN BUKA === */
  @Get('stage-5')
  async getStage5(@CurrentUser() user: AuthUser) {
    await this.assertLegalApproved(user.id);
    const { data } = await this.supabase.admin
      .from('persiapan_buka')
      .select('data')
      .eq('user_id', user.id)
      .maybeSingle();
    return { success: true, data: data?.data || DEFAULT_PERSIAPAN_BUKA };
  }

  @Put('stage-5')
  async putStage5(@CurrentUser() user: AuthUser, @Body() body: any) {
    await this.assertLegalApproved(user.id);
    const { complete, ...payload } = body || {};
    await this.supabase.admin.from('persiapan_buka').upsert({
      user_id: user.id,
      data: payload,
      updated_at: new Date().toISOString(),
    });
    if (complete) await this.advanceStageInternal(user.id, 6);
    return { success: true, data: payload };
  }
}