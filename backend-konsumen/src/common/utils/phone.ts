/** Normalisasi nomor WhatsApp Indonesia ke format tanpa awalan 0 / 62. */
export function normalizePhone(value: string): string {
  return value
    .replace(/\D/g, '')
    .replace(/^0+/, '')
    .replace(/^62/, '');
}
