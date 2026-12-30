// Isi awal Tahap 1-3 dari hasil quiz + usaha terpilih (aturan sederhana, tanpa AI).
import { DEFAULT_IDE_VALIDASI, DEFAULT_PERSIAPAN_BUKA } from '../common/defaults';
import { budgetAmount, budgetTier } from './recommendation';

type Item = [string, string, number]; // nama, keterangan, porsi dari anggaran alat
const SECTORS: Record<string, { target: string[]; unit: string; bahan: string; alat: Item[] }> = {
  Kuliner: { target: ['Karyawan Kantor', 'Mahasiswa'], unit: 'Porsi', bahan: 'Bahan makanan & kemasan', alat: [['Alat masak utama', 'Kompor, wajan, panci', 0.6], ['Wadah & perlengkapan saji', 'Food grade', 0.4], ['Alat tambahan', 'Untuk menambah kapasitas', 0.5]] },
  Fashion: { target: ['Mahasiswa', 'Karyawan Kantor'], unit: 'Pcs', bahan: 'Stok produk & kemasan', alat: [['Perlengkapan foto produk', 'Lampu dan latar', 0.5], ['Rak & gantungan', 'Penyimpanan stok', 0.5], ['Setrika uap', 'Perawatan produk', 0.4]] },
  Thrift: { target: ['Mahasiswa', 'Pemburu Outfit Unik'], unit: 'Pcs', bahan: 'Stok pakaian kurasi & kemasan', alat: [['Gantungan & rak display', 'Penyimpanan & pop-up', 0.45], ['Setrika uap', 'Merapikan pakaian preloved', 0.3], ['Lampu & latar foto', 'Foto katalog online', 0.25]] },
  Retail: { target: ['Warga sekitar', 'Ibu Rumah Tangga'], unit: 'Paket', bahan: 'Stok barang harian (fast-moving)', alat: [['Rak display / etalase', 'Penataan produk', 0.5], ['Timbangan & kalkulator', 'Operasional kasir', 0.25], ['Keranjang & kemasan', 'Belanja pelanggan', 0.25]] },
  Kecantikan: { target: ['Mahasiswa', 'Karyawan Kantor'], unit: 'Pelanggan', bahan: 'Produk habis pakai', alat: [['Peralatan perawatan', 'Alat utama layanan', 0.7], ['Sterilisasi & kebersihan', 'Wajib untuk keamanan', 0.3], ['Kursi & pencahayaan', 'Kenyamanan pelanggan', 0.5]] },
  Jasa: { target: ['Keluarga di sekitar', 'Pemilik UMKM'], unit: 'Order', bahan: 'Perlengkapan habis pakai', alat: [['Peralatan kerja utama', 'Sesuai jenis jasa', 0.7], ['Perlengkapan pendukung', 'Untuk operasional', 0.3], ['Peralatan tambahan', 'Saat order bertambah', 0.5]] },
};
// Saran alat per usaha (nama:harga perkiraan), urut dari yang paling penting
const TOOLS: Record<string, string> = {
  'Camilan Pre-order': 'Wajan & spatula:150000,Toples & kemasan awal:100000,Timbangan dapur:80000,Sealer plastik:150000',
  'Dropship Fashion': 'Paket data & aplikasi katalog:100000,Ring light:90000,Latar foto:60000',
  'Aksesoris & Outfit Lokal': 'Display stand aksesoris:250000,Ring light:150000,Kemasan box & stiker:200000',
  'Reseller Perawatan Diri': 'Stok sampel produk:200000,Kotak penyimpanan:80000,Ring light:90000',
  'Jasa Desain & Admin Online': 'Paket data:100000,Aplikasi desain:100000,Earphone bermikrofon:100000',
  'Jasa Bersih & Antar Jemput': 'Peralatan kebersihan:350000,Tas kurir / box motor:300000,Seragam & kartu nama:150000',
  'Katering Rumahan': 'Kompor 2 tungku:450000,Set panci & wajan:500000,Rice cooker besar:700000,Kotak pengantaran:200000',
  'Thrift Kurasi Kecil': 'Gantungan baju & hanger:150000,Ring light:100000,Poly mailer awal:80000',
  'Toko Thrift Online': 'Gantungan & rak:300000,Setrika uap:250000,Lampu & latar foto:200000,Manekin:250000',
  'Thrift Booth & Pop-up Market': 'Rak portable besi:800000,Setrika uap berdiri:600000,Meja lipat & banner:700000,Lampu sorot booth:400000',
  'Reseller Sembako WA': 'Timbangan digital:120000,Kantong belanja & lakban:80000,Buku / aplikasi kasir:50000',
  'Toko Kelontong Digital': 'Rak barang 3 susun:700000,Timbangan digital:200000,Etalase kaca kecil:600000,Nota & label harga:100000',
  'Minimarket & Grosir Kecil': 'Rak gondola display:3500000,Kulkas minuman:3000000,Meja kasir & scanner:1500000,Papan nama toko:1000000',
  'Nail Art Rumahan': 'Lampu UV/LED:250000,Set kuteks gel:500000,Alat manicure:200000,Sterilisator:300000',
  'Laundry Rumahan': 'Mesin cuci:3500000,Setrika uap:600000,Timbangan laundry:300000,Rak & keranjang:600000,Pengering:4000000',
  'Kedai Minuman': 'Booth:4000000,Freezer / kulkas:3000000,Cup sealer:700000,Blender:800000,Dispenser:500000',
  'Brand Pakaian Lokal': 'Mesin jahit:3000000,Manekin & rak:1200000,Perlengkapan foto:800000,Label & kemasan merek:700000',
  'Salon Kecantikan': 'Kursi salon:4000000,Cermin & meja rias:3000000,Kursi keramas:4000000,Hair dryer & catok:2000000,Sterilisator:800000',
  'Rumah Makan': 'Kompor komersial:3000000,Etalase makanan:3500000,Meja & kursi:5000000,Kulkas / freezer:4000000,Peralatan makan:2000000',
};

// Dokumen khusus (Tahap 4) dan stok awal (Tahap 5) per sektor
const LEGAL: Record<string, [string, string]> = {
  Kuliner: ['PIRT & Halal', 'https://ptsp.halal.go.id/'],
  Kecantikan: ['Cek izin edar BPOM produk', 'https://cekbpom.pom.go.id/'],
  Fashion: ['Pendaftaran merek (opsional)', 'https://dgip.go.id/'],
};
const STOCK: Record<string, string[]> = {
  Kuliner: ['Bahan utama:kg', 'Bumbu & pelengkap:paket', 'Kemasan:pcs'],
  Thrift: ['Pakaian kurasi grade A:pcs', 'Poly mailer / kemasan:pcs', 'Hang tag & label:pcs'],
  Retail: ['Stok barang harian (fast-moving):paket', 'Rak & keranjang display:unit', 'Kantong & nota:pcs'],
  Fashion: ['Produk:pcs', 'Kemasan:pcs', 'Label:pcs'],
  Kecantikan: ['Produk perawatan:pcs', 'Alat sekali pakai:pcs', 'Cairan sanitasi:botol'],
  Jasa: ['Perlengkapan habis pakai:paket', 'Kemasan / nota:pcs'],
};

const FALLBACK = { target: ['Warga sekitar'], unit: 'Unit', bahan: 'Bahan & stok', alat: SECTORS.Jasa.alat };

export function personalize(answers: { bidangUsaha: string; modalAwal: string; lokasiUsaha: string }, biz: { name: string; sector: string }) {
  const tier = budgetTier(answers.modalAwal);
  const budget = budgetAmount(answers.modalAwal);
  const s = SECTORS[biz.sector] || FALLBACK;
  const round = (n: number) => Math.round(n / 1000) * 1000;

  // 50% alat, 43% operasional + buffer 15% = tidak melebihi modal
  // bidang "thrift" yang diketik sendiri tetap memakai daftar alat thrift
  const key = /thrift/i.test(biz.name) ? 'Toko Thrift Online' : biz.name;
  const listed: [string, string, number][] = TOOLS[key]
    ? TOOLS[key].split(',').map((t) => { const [n, p] = t.split(':'); return [n, `Saran untuk ${biz.name}`, Number(p)]; })
    : s.alat.map(([n, sub, share]) => [n, sub, round(budget * 0.5 * share)]); // bidang isian sendiri
  // Centang otomatis selama masih muat dalam separuh modal
  let used = 0;
  const equipment = listed.map(([name, subtitle, price], i) => {
    const selected = used + price <= budget * 0.5;
    if (selected) used += price;
    return { id: `eq-${i + 1}`, name, subtitle, price, selected };
  });
  const ops = budget * 0.43;
  const items: [string, string, number][] = [['Bahan / Stok Utama', s.bahan, ops * 0.75], ['Utilitas', 'Listrik, air, internet', ops * 0.15], ['Pemasaran', 'Promosi', ops * 0.1], ['Buffer 15%', 'Dana darurat', ops * 0.15]];
  const operasionalItems = items.map(([nama, kategori, n], i) => ({ id: `op-${i + 1}`, nama, kategori, nominal: round(n), tipe: 'operasional' }));

  const untung = round(ops * 0.5);
  const modalAlat = equipment.filter((e) => e.selected).reduce((t, e) => t + e.price, 0);
  const tempat = answers.lokasiUsaha === 'Online' ? 'secara online' : `dengan lokasi: ${answers.lokasiUsaha}`;
  const value = `Saya membuka ${biz.name} ${tempat} untuk ${s.target.join(' dan ').toLowerCase()} dengan produk atau layanan yang berkualitas dan terjangkau.`;
  const kapasitas = [10, 25, 50, 100][tier];

  const [docTitle, docUrl] = LEGAL[biz.sector] || ['Cek izin sesuai bidang usaha', 'https://oss.go.id/'];
  const stockKey = /thrift|preloved/i.test(biz.name) || /thrift/i.test(biz.sector)
    ? 'Thrift'
    : /retail|kelontong|minimarket|toko/i.test(biz.name) || /retail/i.test(biz.sector)
      ? 'Retail'
      : biz.sector;
  const stockItems = (STOCK[stockKey] || STOCK.Jasa).map((x, i) => { const [name, unit] = x.split(':'); return { key: `stok-${i + 1}`, name, current: 0, target: kapasitas, unit }; });
  const jadwal: [string, string, number][] = [['1–2', 'Uji coba & minta masukan', 0.4], ['3–5', 'Perbaiki alur kerja', 0.7], ['6–7', 'Promo pembukaan', 1]];

  return {
    legal: { doc_key: 'khusus', title: `Dokumen Khusus: ${biz.sector}`, subtitle: docTitle, prioritas: 'Khusus', status: 'Belum diajukan', portal_url: docUrl, portal_label: 'Buka Portal Resmi', notes: 'Pastikan syarat terbaru di portal resmi.' },
    persiapan: { ...DEFAULT_PERSIAPAN_BUKA, stockItems, aiRecommendation: `Siapkan stok untuk sekitar ${kapasitas} ${s.unit.toLowerCase()} dan sesuaikan setelah melihat penjualan awal.`, launchSchedule: jadwal.map(([hari, fokus, f]) => ({ hari, fokus, target: `${Math.ceil(kapasitas * f)} ${s.unit}` })) },
    ide: { ...DEFAULT_IDE_VALIDASI, namaUsaha: biz.name, quizSummary: answers, targetPembeli: s.target, valuePropositionAi: value },
    modal: { equipment, operasionalItems, targetPenjualanHarian: kapasitas, untungPerBulan: untung, aiStatusLabel: 'PERKIRAAN', aiStatusDescription: 'Disusun dari pilihan modal di quiz.', aiInsight: 'Angka ini perkiraan awal. Ganti dengan harga asli dari supplier.' },
    plan: { kategori_bisnis: biz.sector, target_pelanggan: s.target.join(', '), tagline: `${biz.name} untuk kebutuhanmu`, kapasitas_harian: kapasitas, satuan_kapasitas: s.unit, modal_awal: modalAlat, untung_per_bulan: untung, bep_bulan: Math.max(1, Math.ceil(modalAlat / untung)) },
  };
}