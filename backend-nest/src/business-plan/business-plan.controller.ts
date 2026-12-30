import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { AuthUser, CurrentUser, SupabaseAuthGuard } from '../common/auth.guard';

function mapBplan(row: any) {
  return {
    id: row.id,
    userId: row.user_id,
    namaUsaha: row.nama_usaha,
    tagline: row.tagline,
    pemilikName: row.pemilik_name,
    jenisUsaha: row.jenis_usaha,
    kategoriBisnis: row.kategori_bisnis,
    targetPelanggan: row.target_pelanggan,
    targetModel: row.target_model,
    caraJualMode: row.cara_jual_mode,
    distribusiMode: row.distribusi_mode,
    saluranUtama: row.saluran_utama || [],
    caraJualCatatan: row.cara_jual_catatan,
    jamBuka: row.jam_buka,
    jamTutup: row.jam_tutup,
    kapasitasHarian: row.kapasitas_harian,
    satuanKapasitas: row.satuan_kapasitas,
    pengirimanMode: row.pengiriman_mode,
    operasionalCatatan: row.operasional_catatan,
    modalAwal: Number(row.modal_awal || 0),
    untungPerBulan: Number(row.untung_per_bulan || 0),
    bepBulan: Number(row.bep_bulan || 0),
    updatedAt: row.updated_at,
  };
}

@Controller('business-plan')
@UseGuards(SupabaseAuthGuard)
export class BusinessPlanController {
  constructor(private readonly supabase: SupabaseService) {}

  @Get()
  async getPlan(@CurrentUser() user: AuthUser) {
    let { data } = await this.supabase.admin
      .from('business_plans')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!data) {
      const inserted = await this.supabase.admin
        .from('business_plans')
        .insert({ user_id: user.id, nama_usaha: 'Usaha Baruku', pemilik_name: user.email })
        .select('*')
        .single();
      data = inserted.data;
    }

    return { success: true, data: mapBplan(data) };
  }

  @Put()
  async savePlan(@CurrentUser() user: AuthUser, @Body() body: any) {
    const { advance, ...payload } = body || {};
    const { data } = await this.supabase.admin
      .from('business_plans')
      .upsert(
        {
          user_id: user.id,
          nama_usaha: payload.namaUsaha ?? 'Usaha Baruku',
          tagline: payload.tagline ?? '',
          pemilik_name: payload.pemilikName ?? '',
          jenis_usaha: payload.jenisUsaha ?? 'produk',
          kategori_bisnis: payload.kategoriBisnis ?? 'Kuliner',
          target_pelanggan: payload.targetPelanggan ?? '',
          target_model: payload.targetModel ?? 'b2c',
          cara_jual_mode: payload.caraJualMode ?? 'keduanya',
          distribusi_mode: payload.distribusiMode ?? 'sendiri',
          saluran_utama: payload.saluranUtama ?? [],
          cara_jual_catatan: payload.caraJualCatatan ?? '',
          jam_buka: payload.jamBuka ?? '08:00',
          jam_tutup: payload.jamTutup ?? '20:00',
          kapasitas_harian: Number(payload.kapasitasHarian || 0),
          satuan_kapasitas: payload.satuanKapasitas ?? 'Porsi',
          pengiriman_mode: payload.pengirimanMode ?? 'keduanya',
          operasional_catatan: payload.operasionalCatatan ?? '',
          modal_awal: Number(payload.modalAwal || 0),
          untung_per_bulan: Number(payload.untungPerBulan || 0),
          bep_bulan: Number(payload.bepBulan || 0),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' },
      )
      .select('*')
      .single();

    if (advance) {
      const { data: rm } = await this.supabase.admin
        .from('roadmap_progress')
        .select('current_stage')
        .eq('user_id', user.id)
        .maybeSingle();
      const next = Math.max(rm?.current_stage || 1, 4);
      const completed = Math.min(5, next - 1);
      await this.supabase.admin.from('roadmap_progress').upsert({
        user_id: user.id,
        current_stage: next,
        completion_pct: Math.round((completed / 5) * 100),
        completed_stages: Array.from({ length: completed }, (_, i) => String(i + 1)),
        updated_at: new Date().toISOString(),
      });
    }

    return { success: true, data: mapBplan(data) };
  }
}
