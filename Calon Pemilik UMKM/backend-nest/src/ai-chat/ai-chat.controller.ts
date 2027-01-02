import { BadRequestException, Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../supabase/supabase.service';
import { AuthUser, CurrentUser, SupabaseAuthGuard } from '../common/auth.guard';

@Controller('ai-chat')
@UseGuards(SupabaseAuthGuard)
export class AiChatController {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly config: ConfigService,
  ) {}

  private mapMsg(row: any) {
    return {
      id: row.id,
      role: row.role,
      text: row.text,
      timestamp: new Date(row.created_at).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      card: row.card || null,
    };
  }

  /** Kumpulkan konteks lengkap dari quiz, business plan, roadmap, dan legalitas */
  private async loadUserContext(userId: string) {
    const db = this.supabase.admin;
    const [quiz, plan, road, legal] = await Promise.all([
      db.from('quiz_answers').select('bidang_usaha, modal_awal, pengalaman, waktu_luang, lokasi_usaha').eq('user_id', userId).maybeSingle(),
      db
        .from('business_plans')
        .select(
          'nama_usaha, tagline, pemilik_name, jenis_usaha, kategori_bisnis, target_pelanggan, target_model, cara_jual_mode, distribusi_mode, saluran_utama, cara_jual_catatan, jam_buka, jam_tutup, kapasitas_harian, satuan_kapasitas, pengiriman_mode, operasional_catatan, modal_awal, untung_per_bulan, bep_bulan',
        )
        .eq('user_id', userId)
        .maybeSingle(),
      db.from('roadmap_progress').select('current_stage, completion_pct, completed_stages').eq('user_id', userId).maybeSingle(),
      db.from('legal_documents').select('doc_key, status').eq('user_id', userId),
    ]);
    return {
      quiz: quiz.data || null,
      rencanaUsaha: plan.data || null,
      roadmap: road.data || null,
      dokumenLegal: legal.data || [],
    };
  }

  /** Sertakan data quiz, rencana usaha lengkap, dan dokumen supaya jawaban AI nyambung */
  private async buildPrompt(userId: string, question: string) {
    const ctx = await this.loadUserContext(userId);
    const context = JSON.stringify(ctx);

    return [
      'Kamu adalah NaviBot AI, asisten bisnis UMKM Indonesia yang ramah, konkret, dan terstruktur. Jawab dalam bahasa Indonesia.',
      'Pakai data pengguna di bawah (quiz, business plan, progres roadmap, dokumen legal) bila relevan.',
      'Jika pengguna meminta review/evaluasi Business Plan, berikan: (1) poin yang sudah kuat, (2) potensi risiko/celah (modal, BEP, target pasar, saluran, operasional, atau legalitas), dan (3) 3 saran perbaikan paling praktis. Angka dianggap perkiraan; jangan mengarang data yang tidak ada.',
      `Data pengguna: ${context}`,
      `Pertanyaan: ${question}`,
    ].join('\n');
  }

  private formatRupiah(n: number) {
    return `Rp ${Math.round(n || 0).toLocaleString('id-ID')}`;
  }

  private async buildFallbackReply(userId: string, lower: string) {
    const ctx = await this.loadUserContext(userId);
    const bp: any = ctx.rencanaUsaha || {};
    const modal = Number(bp.modal_awal || 0);
    const untung = Number(bp.untung_per_bulan || 0);
    const bep = Number(bp.bep_bulan || (modal > 0 && untung > 0 ? modal / untung : 0));
    const legalList: any[] = ctx.dokumenLegal || [];
    const verifiedCount = legalList.filter((d) => ['verified', 'approved', 'selesai', 'terverifikasi'].includes(String(d.status || '').toLowerCase())).length;

    if (
      lower.includes('b-plan') ||
      lower.includes('bplan') ||
      lower.includes('business plan') ||
      lower.includes('evaluasi') ||
      lower.includes('review') ||
      lower.includes('sudah benar')
    ) {
      const checks: string[] = [];
      const warnings: string[] = [];

      if (bp.nama_usaha && bp.nama_usaha !== 'Usaha Baruku') {
        checks.push(`Nama & kategori sudah jelas: **${bp.nama_usaha}** (${bp.kategori_bisnis || '-'}).`);
      } else {
        warnings.push('Nama usaha masih default — ganti dengan nama brand yang spesifik.');
      }

      if (bp.target_pelanggan) {
        checks.push(`Target pelanggan terdefinisi (${bp.target_model?.toUpperCase() || 'B2C'}): ${bp.target_pelanggan}.`);
      } else {
        warnings.push('Target pelanggan belum diisi — persempit agar promosi lebih efektif.');
      }

      if (Array.isArray(bp.saluran_utama) && bp.saluran_utama.length > 0) {
        checks.push(`Saluran jual aktif: ${bp.saluran_utama.join(', ')}.`);
      } else {
        warnings.push('Saluran jual utama belum dipilih (mis. WhatsApp, Instagram, Offline/Toko).');
      }

      if (modal > 0 && untung > 0) {
        const bepText = bep.toFixed(1).replace('.', ',');
        checks.push(`Modal ${this.formatRupiah(modal)}, estimasi untung ${this.formatRupiah(untung)}/bln, BEP ±${bepText} bulan.`);
        if (bep > 18) warnings.push('BEP cukup lama (>18 bulan) — pertimbangkan efisiensi biaya bahan atau naikkan margin.');
      } else {
        warnings.push('Angka modal awal atau estimasi untung/bulan belum lengkap untuk menghitung BEP.');
      }

      if (Number(bp.kapasitas_harian || 0) > 0) {
        checks.push(`Kapasitas operasional: ${bp.kapasitas_harian} ${bp.satuan_kapasitas || 'unit'}/hari (${bp.jam_buka || '08:00'}–${bp.jam_tutup || '20:00'}).`);
      } else {
        warnings.push('Kapasitas harian belum diisi.');
      }

      const totalFields = 5;
      const pct = Math.round(((totalFields - Math.min(totalFields, warnings.length)) / totalFields) * 100);
      const replyText = [
        `Berikut evaluasi cepat Business Plan **${bp.nama_usaha || 'kamu'}**:`,
        checks.length ? `\nSudah baik:\n${checks.map((c) => `- ${c}`).join('\n')}` : '',
        warnings.length ? `\nPerlu dilengkapi/dicek:\n${warnings.map((w) => `- ${w}`).join('\n')}` : '\nSemua bagian inti sudah terisi dengan baik!',
        '\nSaran: Fokus validasi harga & kapasitas minggu pertama, lalu pastikan dokumen NIB siap sebelum promosi besar.',
      ]
        .filter(Boolean)
        .join('\n');

      return {
        replyText,
        card: {
          badge: 'EVALUASI B-PLAN',
          description: `${verifiedCount}/${legalList.length || 2} dokumen legal terverifikasi • Tahap Roadmap ${ctx.roadmap?.current_stage || 1}/5`,
          progressLabel: 'Kelengkapan Inti B-Plan',
          progressPct: Math.max(20, pct),
        },
      };
    }

    if (lower.includes('nib') || lower.includes('izin') || lower.includes('legal')) {
      const nib = legalList.find((d) => d.doc_key === 'nib');
      const pct = nib && ['verified', 'approved', 'selesai'].includes(String(nib.status || '').toLowerCase()) ? 100 : verifiedCount > 0 ? 68 : 40;
      return {
        replyText: 'Berikut ringkasan progres legalitasmu saat ini:',
        card: {
          badge: 'ANALISIS AI',
          description: 'Pastikan data lokasi usaha di OSS RBA sudah lengkap sebelum menerbitkan NIB.',
          progressLabel: 'Progres Berkas Legalitas',
          progressPct: pct,
        },
      };
    }

    if (lower.includes('modal') || lower.includes('biaya') || lower.includes('bep')) {
      const detail =
        modal > 0 && untung > 0
          ? `Dengan modal ${this.formatRupiah(modal)} dan estimasi untung ${this.formatRupiah(untung)}/bulan, titik impas (BEP) kamu sekitar ${bep.toFixed(1).replace('.', ',')} bulan. `
          : '';
      return {
        replyText: `${detail}Coba tekan porsi biaya bahan baku lewat supplier grosir agar margin meningkat 5–8% dan BEP lebih cepat tercapai.`,
        card: null,
      };
    }

    if (lower.includes('pemasaran') || lower.includes('tips') || lower.includes('promo')) {
      return {
        replyText:
          '3 langkah cepat minggu ini:\n1. Broadcast WhatsApp ke 50 kontak terdekat\n2. Upload 3 video proses usaha di IG/TikTok\n3. Promo bundling khusus akhir pekan.',
        card: null,
      };
    }

    return {
      replyText:
        'Langkah terbaik sekarang: validasi permintaan dari 3–5 calon pelanggan sekitar, lengkapi Business Plan, lalu lanjutkan tahap Roadmap di NaviBiz.',
      card: null,
    };
  }

  @Get('history')
  async getHistory(@CurrentUser() user: AuthUser) {
    const { data } = await this.supabase.admin
      .from('ai_chat_messages')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (!data || data.length === 0) {
      return {
        success: true,
        data: [
          {
            id: 'chat-welcome',
            role: 'bot',
            text: 'Halo! Saya NaviBot AI, asisten bisnis UMKM Pintar. Ada yang bisa saya bantu hari ini?',
            timestamp: new Date().toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            card: null,
          },
        ],
      };
    }

    return { success: true, data: data.map((r) => this.mapMsg(r)) };
  }

  @Post('messages')
  async sendMessage(@CurrentUser() user: AuthUser, @Body('message') message: string) {
    const text = (message || '').trim();
    if (!text) throw new BadRequestException('Pesan tidak boleh kosong.');

    await this.supabase.admin.from('ai_chat_messages').insert({
      user_id: user.id,
      role: 'user',
      text,
      card: null,
    });

    const apiKey = this.config.get<string>('GEMINI_API_KEY') || '';
    let replyText = '';
    let card: any = null;

    if (apiKey) {
      try {
        // Ganti lewat GEMINI_MODEL di .env kalau model ini dipensiunkan
        const model = this.config.get<string>('GEMINI_MODEL') || 'gemini-3.8-flash';
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: await this.buildPrompt(user.id, text) }] }],
          }),
        });
        const json: any = await res.json();
        if (!res.ok) console.error('Gemini error:', res.status, json?.error?.message);
        const generated = (json?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || '').join('').trim();
        if (generated) {
          replyText = generated;
        } else {
          const fb = await this.buildFallbackReply(user.id, text.toLowerCase());
          replyText = fb.replyText;
          card = fb.card;
        }
      } catch (err) {
        console.error('Gemini request gagal:', err);
        const fb = await this.buildFallbackReply(user.id, text.toLowerCase());
        replyText = fb.replyText;
        card = fb.card;
      }
    } else {
      const fb = await this.buildFallbackReply(user.id, text.toLowerCase());
      replyText = fb.replyText;
      card = fb.card;
    }

    await this.supabase.admin.from('ai_chat_messages').insert({
      user_id: user.id,
      role: 'bot',
      text: replyText,
      card,
    });

    return this.getHistory(user);
  }
}