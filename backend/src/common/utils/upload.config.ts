import { UnsupportedMediaTypeException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { diskStorage } from 'multer';
import { resolveUploadDir } from './paths.js';

/** Ekstensi file ditentukan dari MIME type, bukan dari nama file kiriman client. */
export const ALLOWED_IMAGE_MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Opsi multer bersama untuk upload gambar (dipakai /uploads dan produk pemilik UMKM). */
export function createImageMulterOptions(config: ConfigService): MulterOptions {
  const uploadDir = resolveUploadDir(config.get<string>('UPLOAD_DIR', 'uploads'));
  mkdirSync(uploadDir, { recursive: true });
  return {
    storage: diskStorage({
      destination: uploadDir,
      filename: (_request, file, callback) => {
        const extension = ALLOWED_IMAGE_MIME_EXT[file.mimetype] ?? '';
        callback(null, `${randomUUID()}${extension}`);
      },
    }),
    limits: { fileSize: MAX_IMAGE_UPLOAD_BYTES },
    fileFilter: (_request, file, callback) => {
      if (!ALLOWED_IMAGE_MIME_EXT[file.mimetype]) {
        callback(
          new UnsupportedMediaTypeException('File harus berupa gambar (JPG, PNG, atau WEBP).'),
          false,
        );
        return;
      }
      callback(null, true);
    },
  };
}
