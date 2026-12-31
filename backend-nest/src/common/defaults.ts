export const QUIZ_QUESTIONS = [
  {
    id: 'bidangUsaha',
    number: 1,
    question: 'Bidang usaha apa yang paling menarik untuk kamu jalankan?',
    helper:
      'Pilih bidang usaha yang paling sesuai dengan minatmu. Semua rekomendasi dan tahapan roadmap akan mengikuti pilihan ini.',
    options: ['Kuliner', 'Fashion', 'Thrift', 'Retail', 'Kecantikan', 'Jasa'],
  },
  {
    id: 'modalAwal',
    number: 2,
    question: 'Berapa modal awal yang siap kamu investasikan?',
    helper:
      'Estimasi modal membantu kami menyesuaikan rekomendasi usaha dan rincian alat dengan kemampuan finansialmu.',
    options: [
      '< Rp 500 Ribu',
      'Rp 500 Ribu - 1 Juta',
      'Rp 1 - 3 Juta',
      'Rp 3 - 5 Juta',
      'Rp 5 - 10 Juta',
      'Rp 10 - 20 Juta',
      'Rp 20 - 50 Juta',
      '> Rp 50 Juta',
    ],
  },
  {
    id: 'pengalaman',
    number: 3,
    question: 'Seberapa jauh pengalamanmu dalam berbisnis?',
    helper:
      'Tidak perlu khawatir jika masih pemula. Jawabanmu membantu kami menentukan roadmap yang paling sesuai.',
    options: [
      'Belum Pernah Berbisnis',
      'Membantu Usaha Keluarga',
      'Menjalankan Usaha Kecil',
      'Sedang Menjalankan Usaha',
    ],
  },
  {
    id: 'waktuLuang',
    number: 4,
    question: 'Berapa waktu yang bisa kamu alokasikan untuk mengelola usaha?',
    helper:
      'Ketersediaan waktu akan memengaruhi jenis usaha dan strategi yang direkomendasikan.',
    options: ['< 2 Jam per Hari', '2-4 Jam per Hari', '4-8 Jam per Hari', 'Full-Time'],
  },
  {
    id: 'lokasiUsaha',
    number: 5,
    question: 'Di mana rencananya kamu akan menjalankan usaha?',
    helper:
      'Pilih model lokasi yang sesuai (bisa offline, online, atau gabungan keduanya).',
    options: [
      'Online saja (dari mana saja)',
      'Rumah (Offline / Pre-order)',
      'Rumah + Online',
      'Pop-up / Booth / Stand',
      'Pop-up / Booth + Online',
      'Sewa Ruko / Kios',
      'Sewa Ruko + Online',
      'Titip Jual di Toko / Warung',
    ],
  },
];

export const DEFAULT_IDE_VALIDASI = {
  namaUsaha: '',
  deskripsi: '',
  quizSummary: {
    bidangUsaha: 'Kuliner',
    modalAwal: 'Rp 1-5 Juta',
    pengalaman: 'Belum Pernah Berbisnis',
    waktuLuang: '2-4 Jam per Hari',
    lokasiUsaha: 'Rumah',
  },
  checklist: [
    {
      key: 'pelanggan',
      label: 'Saya sudah tanya ke min 3 calon pelanggan',
      checked: false,
      note: '',
      placeholder: 'Ceritakan feedback berkesan...',
    },
    {
      key: 'kompetitor',
      label: 'Saya tahu kompetitor utama',
      checked: false,
      note: '',
      placeholder: 'Sebutkan nama kompetitor...',
    },
    {
      key: 'permintaan',
      label: 'Saya yakin ada permintaan',
      checked: false,
      note: '',
      placeholder: 'Di area mana? (cth: Bojongsoang)',
    },
    {
      key: 'waktu',
      label: 'Siap luangkan waktu (sesuai quiz)',
      checked: false,
      note: '',
      placeholder: '',
    },
  ],
  targetPembeli: ['Karyawan Kantor', 'Mahasiswa'],
  ageMin: 18,
  ageMax: 45,
  dayaBeli: 'menengah',
  jangkauanArea: 'kecamatan',
  valuePropositionMode: 'ai',
  valuePropositionAi:
    'Saya membuka usaha rumahan praktis untuk pelanggan sekitar yang membutuhkan produk berkualitas dengan harga bersahabat.',
  valuePropositionManual: '',
};

export const DEFAULT_MODAL_DATA = {
  equipment: [
    { id: 'eq-1', name: 'Kompor Gas 2 Tungku', subtitle: 'Rekomendasi Utama', price: 450000, selected: true },
    { id: 'eq-2', name: 'Rice Cooker Industri', subtitle: 'Kapasitas 10L', price: 1200000, selected: false },
    { id: 'eq-3', name: 'Meja Persiapan Stainless', subtitle: 'Food Grade', price: 850000, selected: false },
    { id: 'eq-4', name: 'Set Alat Masak', subtitle: 'Wajan, Sutil, dll', price: 350000, selected: true },
  ],
  operasionalItems: [
    { id: 'op-1', nama: 'Bahan Baku Utama', kategori: 'Beras, Lauk, Sayur', nominal: 4500000, tipe: 'operasional' },
    { id: 'op-2', nama: 'Gas dan Listrik', kategori: 'Biaya Utilitas', nominal: 350000, tipe: 'operasional' },
    { id: 'op-3', nama: 'Pemasaran', kategori: 'Ads/Flyer', nominal: 200000, tipe: 'operasional' },
    { id: 'op-4', nama: 'Buffer 15%', kategori: 'Dana Darurat (Rekomendasi AI)', nominal: 757000, tipe: 'operasional' },
  ],
  targetPenjualanHarian: 50,
  untungPerBulan: 1800000,
  aiStatusLabel: 'WAJAR',
  aiStatusDescription: 'Modal awalmu berada dalam benchmark UMKM sejenis.',
  aiInsight:
    'Modal awalmu cukup realistis untuk skala mikro. Coba cari supplier grosir untuk meningkatkan margin keuntungan sebesar 5–8%.',
};

export const DEFAULT_LEGAL_DOCS = [
  {
    doc_key: 'nib',
    title: 'NIB (Nomor Induk Berusaha)',
    subtitle: 'Izin dasar usaha melalui OSS RBA',
    prioritas: 'Utama',
    status: 'On Progres',
    portal_url: 'https://oss.go.id/',
    portal_label: 'Lanjut ke Portal OSS',
    file_name: null,
    notes: 'Lengkapi data lokasi usaha sebelum menerbitkan sertifikat NIB.',
    steps: [
      { label: 'Pendaftaran Akun OSS', status: 'done' },
      { label: 'Verifikasi Data Profil', status: 'active' },
      { label: 'Input Data Usaha & Lokasi', status: 'pending' },
      { label: 'Penerbitan Sertifikat NIB', status: 'pending' },
    ],
  },
  {
    doc_key: 'npwp',
    title: 'NPWP Badan/Pribadi',
    subtitle: 'Belum diajukan',
    prioritas: 'Pendukung',
    status: 'Belum diajukan',
    portal_url: 'https://ereg.pajak.go.id/',
    portal_label: 'Buka Portal Pajak',
    file_name: null,
    notes: 'Gunakan NIK yang sudah terpadankan sebagai NPWP pribadi untuk usaha mikro.',
    steps: null,
  },
  {
    doc_key: 'rekening',
    title: 'Rekening Bisnis',
    subtitle: 'Efisienkan pembukuan Anda',
    prioritas: 'Pendukung',
    status: 'Belum diajukan',
    portal_url: '',
    portal_label: '',
    file_name: null,
    notes: 'Pisahkan rekening pribadi dan usaha agar arus kas mudah dicatat.',
    steps: null,
  },
  {
    doc_key: 'khusus',
    title: 'Dokumen Khusus: Kuliner',
    subtitle: 'PIRT & Halal MUI',
    prioritas: 'Khusus',
    status: 'Belum diajukan',
    portal_url: 'https://ptsp.halal.go.id/',
    portal_label: 'Buka Portal Halal',
    file_name: null,
    notes: 'Sertifikasi Halal self-declare tersedia gratis bagi UMKM kuliner mikro.',
    steps: null,
  },
];

export const DEFAULT_PERSIAPAN_BUKA = {
  stockItems: [
    { key: 'ayam', name: 'Ayam Potong', current: 20, target: 50, unit: 'kg' },
    { key: 'beras', name: 'Beras Premium', current: 100, target: 100, unit: 'kg' },
    { key: 'minyak', name: 'Minyak Goreng', current: 5, target: 20, unit: 'L' },
  ],
  aiRecommendation:
    'Permintaan akhir pekan cenderung naik 20–25%. Pastikan stok bahan baku utama mencukupi.',
  promos: [
    {
      key: 'wa_blast',
      title: 'Broadcast WhatsApp',
      description: 'Siapkan pesan pembukaan untuk 150+ kontak',
      active: true,
      tone: 'green',
    },
    {
      key: 'socmed',
      title: 'Social Media Blitz',
      description: 'Post 3 momen IG & TikTok',
      active: false,
      tone: 'blue',
    },
    {
      key: 'promo_open',
      title: 'Promo Opening',
      description: 'Aktifkan voucher Beli 1 Gratis 1',
      active: false,
      tone: 'pink',
    },
  ],
  paymentMethods: ['qris', 'tunai'],
  launchSchedule: [
    { hari: '1–2', fokus: 'Soft Opening & Feedback', target: '20 Porsi' },
    { hari: '3–5', fokus: 'Optimasi Workflow Dapur', target: '35 Porsi' },
    { hari: '6–7', fokus: 'Grand Opening Campaign', target: '50+ Porsi' },
  ],
  score: 'A',
};

export function mapProfile(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    address: row.address || '',
    city: row.city || '',
    district: row.district || '',
    avatarUrl: row.avatar_url || null,
    role: row.role,
    isVerified: Boolean(row.is_verified),
    hasCompletedQuiz: Boolean(row.has_completed_quiz),
    joinedAt: row.joined_at,
  };
}