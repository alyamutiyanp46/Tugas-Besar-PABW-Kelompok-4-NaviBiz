// Rekomendasi usaha berbasis aturan (tanpa AI). Semua bidang di quiz punya pasangan di CATALOG.
type Biz = {
  id: string;
  name: string;
  sector: string;
  tier: number;
  home: boolean;
  online: boolean;
  booth: boolean;
  hours: number;
  capital: string;
  bep: string;
  summary: string;
};

// tier modal: 0 = <1 juta, 1 = 1-5 juta, 2 = 5-20 juta, 3 = >20 juta
// hours: kebutuhan minimal (1 = <2 jam, 2 = 2-4 jam, 3 = 4-8 jam, 4 = full-time)
const b = (
  id: string,
  name: string,
  sector: string,
  tier: number,
  home: boolean,
  online: boolean,
  booth: boolean,
  hours: number,
  capital: string,
  bep: string,
  summary: string,
): Biz => ({ id, name, sector, tier, home, online, booth, hours, capital, bep, summary });

export const CATALOG: Biz[] = [
  // Kuliner
  b('camilan-po', 'Camilan Pre-order', 'Kuliner', 0, true, true, true, 1, 'Rp 300 rb – 1 Juta', '± 2 Bulan', 'Jual camilan rumahan dengan sistem pesan dulu baru produksi.'),
  b('katering', 'Katering Rumahan', 'Kuliner', 1, true, false, false, 3, 'Rp 2 – 5 Juta', '± 4 Bulan', 'Makanan harian pre-order untuk pekerja dan mahasiswa.'),
  b('kedai', 'Kedai Minuman', 'Kuliner', 2, false, false, true, 4, 'Rp 8 – 20 Juta', '± 8 Bulan', 'Booth atau kedai kecil di lokasi ramai.'),
  b('resto', 'Rumah Makan', 'Kuliner', 3, false, false, false, 4, 'Rp 30 – 80 Juta', '± 18 Bulan', 'Rumah makan di ruko.'),

  // Fashion
  b('dropship-fashion', 'Dropship Fashion', 'Fashion', 0, true, true, false, 1, 'Rp 100 – 500 rb', '± 1 Bulan', 'Jual pakaian tanpa menyimpan stok.'),
  b('brand-aksesori', 'Aksesoris & Outfit Lokal', 'Fashion', 1, true, true, true, 2, 'Rp 1,5 – 5 Juta', '± 3 Bulan', 'Kurasi aksesoris dan outfit kasual lokal.'),
  b('butik', 'Brand Pakaian Lokal', 'Fashion', 2, true, true, true, 3, 'Rp 7 – 20 Juta', '± 9 Bulan', 'Produksi koleksi kecil dengan merek sendiri.'),

  // Thrift
  b('thrift-starter', 'Thrift Kurasi Kecil', 'Thrift', 0, true, true, true, 1, 'Rp 400 rb – 1 Juta', '± 2 Bulan', 'Mulai jual pakaian preloved pilihan lewat IG & WhatsApp.'),
  b('thrift', 'Toko Thrift Online', 'Thrift', 1, true, true, true, 2, 'Rp 1 – 4 Juta', '± 3 Bulan', 'Kurasi pakaian bekas layak pakai grade A.'),
  b('thrift-popup', 'Thrift Booth & Pop-up Market', 'Thrift', 2, false, true, true, 3, 'Rp 5 – 15 Juta', '± 6 Bulan', 'Usaha thrift dengan stok bal pilihan & booth akhir pekan.'),

  // Retail
  b('retail-wa', 'Reseller Sembako WA', 'Retail', 0, true, true, false, 1, 'Rp 500 rb – 1 Juta', '± 2 Bulan', 'Jual kebutuhan harian warga sekitar sistem pesan antar WA.'),
  b('retail-kelontong', 'Toko Kelontong Digital', 'Retail', 1, true, true, false, 3, 'Rp 2 – 5 Juta', '± 5 Bulan', 'Warung kebutuhan harian dengan pencatatan rapi & order WA.'),
  b('retail-mini', 'Minimarket & Grosir Kecil', 'Retail', 2, false, false, false, 4, 'Rp 10 – 20 Juta', '± 9 Bulan', 'Toko retail lengkap di area perumahan berkembang.'),

  // Kecantikan
  b('reseller-skincare', 'Reseller Perawatan Diri', 'Kecantikan', 0, true, true, false, 1, 'Rp 500 rb – 1 Juta', '± 2 Bulan', 'Jual produk perawatan resmi ber-BPOM dalam jumlah kecil.'),
  b('nail-art', 'Nail Art Rumahan', 'Kecantikan', 1, true, false, true, 2, 'Rp 1,5 – 5 Juta', '± 4 Bulan', 'Layanan kuku dengan janji temu.'),
  b('salon', 'Salon Kecantikan', 'Kecantikan', 3, false, false, false, 4, 'Rp 25 – 60 Juta', '± 18 Bulan', 'Salon dengan tempat usaha sendiri.'),

  // Jasa
  b('jasa-desain', 'Jasa Desain & Admin Online', 'Jasa', 0, true, true, false, 2, 'Di bawah Rp 500 rb', '± 1 Bulan', 'Bantu UMKM membuat konten dan membalas pesanan.'),
  b('jasa-bersih', 'Jasa Bersih & Antar Jemput', 'Jasa', 1, true, true, false, 2, 'Rp 1 – 4 Juta', '± 3 Bulan', 'Layanan kebersihan & kurir lokal area perumahan.'),
  b('laundry', 'Laundry Rumahan', 'Jasa', 2, true, false, false, 3, 'Rp 8 – 18 Juta', '± 10 Bulan', 'Cuci setrika untuk warga sekitar.'),
];

const TIERS: Record<string, number> = {
  '< Rp 500 Ribu': 0,
  'Rp 500 Ribu - 1 Juta': 0,
  '< Rp 1 Juta': 0,
  'Rp 1 - 3 Juta': 1,
  'Rp 3 - 5 Juta': 1,
  'Rp 1-5 Juta': 1,
  'Rp 5 - 10 Juta': 2,
  'Rp 10 - 20 Juta': 2,
  'Rp 5-20 Juta': 2,
  'Rp 20 - 50 Juta': 3,
  '> Rp 50 Juta': 3,
  '> Rp 20 Juta': 3,
};

const BUDGET_MIDPOINTS: Record<string, number> = {
  '< Rp 500 Ribu': 400_000,
  'Rp 500 Ribu - 1 Juta': 750_000,
  '< Rp 1 Juta': 700_000,
  'Rp 1 - 3 Juta': 2_000_000,
  'Rp 3 - 5 Juta': 4_000_000,
  'Rp 1-5 Juta': 3_000_000,
  'Rp 5 - 10 Juta': 7_500_000,
  'Rp 10 - 20 Juta': 15_000_000,
  'Rp 5-20 Juta': 12_000_000,
  'Rp 20 - 50 Juta': 35_000_000,
  '> Rp 50 Juta': 60_000_000,
  '> Rp 20 Juta': 30_000_000,
};

export function budgetAmount(value: string): number {
  if (value in BUDGET_MIDPOINTS) return BUDGET_MIDPOINTS[value];
  const n = Number(String(value).replace(/\D/g, ''));
  return n > 0 ? n : 3_000_000;
}
const HOURS: Record<string, number> = {
  '< 2 Jam per Hari': 1,
  '2-4 Jam per Hari': 2,
  '4-8 Jam per Hari': 3,
  'Full-Time': 4,
};

export function budgetTier(value: string): number {
  if (value in TIERS) return TIERS[value];
  const n = Number(String(value).replace(/\D/g, ''));
  return n < 1_000_000 ? 0 : n <= 5_000_000 ? 1 : n <= 20_000_000 ? 2 : 3;
}

export function recommend(a: {
  bidangUsaha: string;
  modalAwal: string;
  waktuLuang: string;
  lokasiUsaha: string;
}) {
  const tier = budgetTier(a.modalAwal);
  const hours = HOURS[a.waktuLuang] || 2;
  const sector = String(a.bidangUsaha || 'Kuliner').toLowerCase();
  const list: Biz[] = CATALOG.filter((x) => x.tier <= tier);

  return list
    .map((x) => {
      const reasons = [`Perkiraan modal: ${x.capital}`];
      let score = 30;
      if (x.sector.toLowerCase() === sector) {
        score += 35;
        reasons.push(`Sesuai bidang pilihanmu: ${x.sector}`);
      }
      score += 20 - (tier - x.tier) * 4;
      if (x.hours <= hours) {
        score += 8;
        reasons.push('Cocok dengan waktu luangmu');
      }
      const loc = String(a.lokasiUsaha || '').toLowerCase();
      const locOk = loc.includes('online') && loc.includes('rumah')
        ? x.home || x.online
        : loc.includes('online') && loc.includes('booth')
          ? x.booth || x.online
          : loc.includes('online') && loc.includes('ruko')
            ? x.online || x.tier >= 1
            : loc.includes('online')
              ? x.online
              : loc.includes('rumah')
                ? x.home
                : loc.includes('booth') || loc.includes('pop-up')
                  ? x.booth
                  : loc.includes('ruko') || loc.includes('kios')
                    ? !x.home || x.tier >= 2
                    : loc.includes('titip')
                      ? x.home && x.tier <= 2
                      : false;
      if (locOk) {
        score += 7;
        reasons.push(`Cocok dijalankan dari: ${a.lokasiUsaha}`);
      }
      const imageTone =
        x.sector === 'Kuliner'
          ? 'warning'
          : x.sector === 'Fashion' || x.sector === 'Thrift' || x.sector === 'Retail'
            ? 'primary'
            : 'pink';
      return {
        id: x.id,
        name: x.name,
        sector: x.sector,
        matchScore: Math.min(99, score),
        summary: x.summary,
        reasons,
        estimatedCapital: x.capital,
        estimatedBep: x.bep,
        imageTone,
        isTopPick: false,
      };
    })
    .sort((p, q) => q.matchScore - p.matchScore)
    .slice(0, 3)
    .map((r, i) => ({ ...r, isTopPick: i === 0 }));
}
