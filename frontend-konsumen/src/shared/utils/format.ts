export function formatRupiah(value: number): string {
  const formatted = new Intl.NumberFormat('id-ID').format(Math.abs(Math.round(value)));
  return `${value < 0 ? '-' : ''}Rp ${formatted}`;
}
