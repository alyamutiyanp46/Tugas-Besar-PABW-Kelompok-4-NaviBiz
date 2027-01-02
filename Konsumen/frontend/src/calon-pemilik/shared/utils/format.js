/**
 * Format angka menjadi Rupiah (cth: 2000000 -> 'Rp2.000.000')
 */
export function formatRupiah(value) {
  return `Rp${Number(value || 0).toLocaleString('id-ID')}`;
}

/**
 * Format ringkas Rupiah (cth: 450000 -> 'Rp450rb', 1200000 -> 'Rp1,2jt')
 */
export function formatRupiahShort(value) {
  const n = Number(value || 0);
  if (n >= 1000000) {
    const jt = n / 1000000;
    return `Rp${jt % 1 === 0 ? jt.toFixed(0) : jt.toFixed(1).replace('.', ',')}jt`;
  }
  if (n >= 1000) {
    return `Rp${Math.round(n / 1000)}rb`;
  }
  return `Rp${n}`;
}

/**
 * Ambil inisial nama (maks 2 huruf)
 */
export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'N';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
