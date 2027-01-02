import { resolve } from 'node:path';

/** Folder penyimpanan file upload, di-resolve relatif terhadap working directory backend. */
export function resolveUploadDir(uploadDir = 'uploads'): string {
  return resolve(process.cwd(), uploadDir);
}
