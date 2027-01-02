/**
 * Kirim laporan bug/keluhan ke backend Admin/Pemerintah NaviBiz.
 * Endpoint publik: POST {VITE_REPORT_API_URL}/reports (tanpa token).
 */
const REPORT_API_URL = (import.meta.env.VITE_REPORT_API_URL || 'http://localhost:3000/api').replace(/\/+$/, '');

export async function sendReport(payload) {
  let res;
  try {
    res = await fetch(`${REPORT_API_URL}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server laporan. Pastikan backend Admin berjalan.');
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
    throw new Error(message || `Gagal mengirim laporan (HTTP ${res.status}).`);
  }
  return data;
}
