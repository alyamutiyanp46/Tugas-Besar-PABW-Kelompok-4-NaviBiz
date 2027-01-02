import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { UserReport } from '@prisma/client';

export type MailOutcome = { status: 'pending' | 'sent' | 'failed'; error?: string };

const ROLE_LABEL: Record<string, string> = {
  pemilik_umkm: 'Pemilik UMKM',
  calon_pemilik_umkm: 'Calon Pemilik UMKM',
  konsumen: 'Konsumen',
};

const CATEGORY_LABEL: Record<string, string> = {
  bug: 'Bug',
  complaint: 'Keluhan',
  suggestion: 'Saran',
  other: 'Lainnya',
};

/**
 * Kirim salinan laporan ke Gmail NaviBiz lewat Resend (HTTP API).
 * Jika RESEND_API_KEY atau REPORT_NOTIFY_EMAIL belum diisi, status email
 * dibiarkan 'pending' dan laporan tetap tersimpan di database.
 */
@Injectable()
export class ReportMailService {
  private readonly logger = new Logger(ReportMailService.name);

  constructor(private readonly config: ConfigService) {}

  async notify(report: UserReport): Promise<MailOutcome> {
    const apiKey = this.config.get<string>('RESEND_API_KEY')?.trim();
    const to = this.config.get<string>('REPORT_NOTIFY_EMAIL')?.trim();
    const from = this.config.get<string>('REPORT_EMAIL_FROM')?.trim() || 'NaviBiz <onboarding@resend.dev>';

    if (!apiKey || !to) return { status: 'pending' };

    const role = ROLE_LABEL[report.reporterRole] ?? report.reporterRole;
    const category = CATEGORY_LABEL[report.category] ?? report.category;
    const text = [
      'Laporan baru masuk ke NaviBiz',
      '',
      `ID       : ${report.id}`,
      `Peran    : ${role}`,
      `Nama     : ${report.reporterName}`,
      `Email    : ${report.reporterEmail}`,
      `Telepon  : ${report.reporterPhone || '-'}`,
      `Kategori : ${category}`,
      `Judul    : ${report.subject}`,
      `Halaman  : ${report.pageUrl || '-'}`,
      `Waktu    : ${report.createdAt.toISOString()}`,
      '',
      'Pesan:',
      report.message,
    ].join('\n');

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: to.split(',').map((value) => value.trim()).filter(Boolean),
          subject: `[NaviBiz Report] [${category}] ${report.subject}`,
          text,
        }),
      });

      if (!res.ok) {
        const body = await res.text().catch(() => '');
        const error = `Resend HTTP ${res.status}: ${body.slice(0, 300)}`;
        this.logger.warn(error);
        return { status: 'failed', error };
      }
      return { status: 'sent' };
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Gagal mengirim email laporan: ${error}`);
      return { status: 'failed', error: error.slice(0, 300) };
    }
  }
}
