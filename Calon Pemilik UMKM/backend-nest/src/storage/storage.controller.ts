import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SupabaseService } from '../supabase/supabase.service';
import { AuthUser, CurrentUser, SupabaseAuthGuard } from '../common/auth.guard';

@Controller('storage')
@UseGuards(SupabaseAuthGuard)
export class StorageController {
  constructor(private readonly supabase: SupabaseService) {}

  @Post('legal-proof')
  @UseInterceptors(FileInterceptor('file'))
  async uploadLegalProof(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: Express.Multer.File,
    @Body('docKey') docKey: string,
  ) {
    if (!file) throw new BadRequestException('File bukti wajib diunggah.');
    if (!docKey) throw new BadRequestException('docKey wajib diisi.');

    const { data: current } = await this.supabase.admin
      .from('legal_documents')
      .select('status')
      .eq('user_id', user.id)
      .eq('doc_key', docKey)
      .maybeSingle();
    if (!current) throw new BadRequestException('Dokumen tidak ditemukan.');
    if (current.status === 'Disetujui') throw new BadRequestException('Dokumen sudah disetujui.');

    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${user.id}/${docKey}_${Date.now()}_${safeName}`;

    const { error: uploadErr } = await this.supabase.admin.storage
      .from('legal-proofs')
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (uploadErr) {
      throw new BadRequestException(`Gagal upload ke Supabase Storage: ${uploadErr.message}`);
    }

    const { error: updateErr } = await this.supabase.admin
      .from('legal_documents')
      .update({
        file_name: file.originalname,
        file_path: storagePath,
        status: 'Menunggu verifikasi',
        review_note: null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)
      .eq('doc_key', docKey);
    if (updateErr) throw new BadRequestException(updateErr.message);

    const { data: docs } = await this.supabase.admin
      .from('legal_documents')
      .select('*')
      .eq('user_id', user.id);

    const mapped = (docs || []).filter((d) => d.doc_key !== 'khusus').map((row) => ({
      key: row.doc_key,
      title: row.title,
      subtitle: row.subtitle,
      prioritas: row.prioritas,
      status: row.status,
      portalUrl: row.portal_url || '',
      portalLabel: row.portal_label || '',
      fileName: row.file_name || null,
      notes: row.notes || '',
      reviewNote: row.review_note || '',
      steps: row.steps || undefined,
    }));

    return {
      success: true,
      data: { docKey, fileName: file.originalname, documents: mapped },
    };
  }
}