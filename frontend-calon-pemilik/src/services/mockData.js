/**
 * @file mockData.js
 * Mock dataset sementara untuk role Calon Pemilik UMKM - NaviBiz.
 * Struktur data mengikuti `src/types/calonPemilik.types.js` agar siap disambungkan ke NestJS + Supabase.
 */

export const INITIAL_USER = {
  id: 'u-audrey-001',
  name: 'Audrey Abraham',
  email: 'audreyabraham@gmail.com',
  phone: '812 3456 7890',
  address: 'Jl. Telekomunikasi No. 1, Buah Batu, Bandung',
  city: 'Surabaya',
  avatarUrl: null,
  role: 'calon_pemilik',
  isVerified: true,
  hasCompletedQuiz: true,
  joinedAt: '2025-01-12',
};

export const QUIZ_QUESTIONS = [
  {
    id: 'bidangUsaha',
    number: 1,
    question: 'Bidang usaha apa yang paling menarik untuk kamu jalankan?',
    helper: 'Pilih bidang yang paling sesuai dengan minatmu. Kami akan menggunakannya untuk memberikan rekomendasi usaha yang lebih relevan.',
    options: ['Kuliner', 'Fashion', 'Kecantikan', 'Jasa', 'Lainnya'],
  },
  {
    id: 'modalAwal',
    number: 2,
    question: 'Berapa modal awal yang siap kamu investasikan?',
    helper: 'Estimasi modal membantu kami menyesuaikan rekomendasi usaha dengan kemampuan finansialmu saat ini.',
    options: ['< Rp 1 Juta', 'Rp 1-5 Juta', 'Rp 5-20 Juta', '> Rp 20 Juta'],
  },
  {
    id: 'pengalaman',
    number: 3,
    question: 'Seberapa jauh pengalamanmu dalam berbisnis?',
    helper: 'Tidak perlu khawatir jika masih pemula. Jawabanmu membantu kami menentukan roadmap yang paling sesuai.',
    options: ['Belum Pernah Berbisnis', 'Membantu Usaha Keluarga', 'Menjalankan Usaha Kecil', 'Sedang Menjalankan Usaha'],
  },
  {
    id: 'waktuLuang',
    number: 4,
    question: 'Berapa waktu yang bisa kamu alokasikan untuk mengelola usaha?',
    helper: 'Ketersediaan waktu akan memengaruhi jenis usaha dan strategi yang direkomendasikan.',
    options: ['< 2 Jam per Hari', '2-4 Jam per Hari', '4-8 Jam per Hari', 'Full-Time'],
  },
  {
    id: 'lokasiUsaha',
    number: 5,
    question: 'Di mana rencananya kamu akan menjalankan usaha?',
    helper: 'Lokasi usaha membantu AI menentukan peluang pasar dan rekomendasi area yang potensial.',
    options: ['Rumah', 'Sewa Ruko', 'Online', 'Belum Menentukan'],
  },
];

export const INITIAL_RECOMMENDATIONS = [
  {
    id: 'rec-katering',
    name: 'Katering Rumahan',
    sector: 'Kuliner',
    matchScore: 79,
    summary: 'Bisnis makanan rumahan berbasis pre-order harian untuk pekerja kantor dan mahasiswa.',
    reasons: [
      'Modal awal terjangkau (< Rp5 Juta)',
      'Sesuai alokasi waktu usaha yang dimiliki',
      'Potensi pasar di lingkungan perumahan tinggi',
    ],
    estimatedCapital: 'Rp 2–5 Juta',
    estimatedBep: '± 4 Bulan',
    imageTone: 'warning',
    isTopPick: true,
  },
  {
    id: 'rec-kelontong',
    name: 'Toko Kelontong Digital',
    sector: 'Jasa & Retail',
    matchScore: 67,
    summary: 'Menjual kebutuhan harian warga sekitar dengan pemesanan cepat melalui WhatsApp.',
    reasons: [
      'Permintaan stabil setiap hari',
      'Bisa dimulai dari garasi rumah',
      'Perputaran stok mudah dipantau',
    ],
    estimatedCapital: 'Rp 3–8 Juta',
    estimatedBep: '± 6 Bulan',
    imageTone: 'primary',
    isTopPick: false,
  },
  {
    id: 'rec-bakery',
    name: 'Bakery dari Rumah',
    sector: 'Kuliner',
    matchScore: 64,
    summary: 'Roti dan kue homemade dengan sistem pre-order mingguan via Instagram & WhatsApp.',
    reasons: [
      'Margin keuntungan cukup tinggi',
      'Cocok untuk sistem batch pre-order',
      'Minim risiko stok terbuang',
    ],
    estimatedCapital: 'Rp 2–6 Juta',
    estimatedBep: '± 5 Bulan',
    imageTone: 'pink',
    isTopPick: false,
  },
];

export const INITIAL_IDE_VALIDASI = {
  namaUsaha: 'Dapur Bunda Sari',
  deskripsi: 'Katering rumahan bergizi dengan harga bersahabat untuk karyawan kantor dan mahasiswa di area Buah Batu.',
  quizSummary: {
    bidangUsaha: 'Kuliner',
    modalAwal: 'Rp 1-5 Juta',
    pengalaman: 'Membantu Usaha Keluarga',
    waktuLuang: '2-4 Jam per Hari',
    lokasiUsaha: 'Rumah',
  },
  checklist: [
    {
      key: 'pelanggan',
      label: 'Saya sudah tanya ke min 3 calon pelanggan',
      checked: true,
      note: 'Mereka suka paket makan siang praktis Rp18rb–Rp25rb.',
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
      checked: true,
      note: '',
      placeholder: '',
    },
  ],
  targetPembeli: ['Karyawan Kantor', 'Mahasiswa'],
  ageMin: 18,
  ageMax: 58,
  dayaBeli: 'menengah',
  jangkauanArea: 'kecamatan',
  valuePropositionMode: 'ai',
  valuePropositionAi:
    "Saya membuka katering rumahan 'Dapur Bunda Sari' untuk karyawan sibuk yang membutuhkan nutrisi harian seimbang tanpa harus keluar kantor, dengan harga bersahabat dan langganan harian.",
  valuePropositionManual: 'Saya menjual Catering Makan Siang Sore untuk Karyawan Kantor dan Mahasiswa yang ingin makan enak dan murah.',
};

export const INITIAL_MODAL_DATA = {
  equipment: [
    { id: 'eq-1', name: 'Kompor Gas 2 Tungku', subtitle: 'Rekomendasi Utama', price: 450000, selected: true },
    { id: 'eq-2', name: 'Rice Cooker Industri', subtitle: 'Kapasitas 10L', price: 1200000, selected: true },
    { id: 'eq-3', name: 'Meja Persiapan Stainless', subtitle: 'Food Grade', price: 850000, selected: false },
    { id: 'eq-4', name: 'Set Alat Masak', subtitle: 'Wajan, Sutil, dll', price: 350000, selected: true },
  ],
  operasionalItems: [
    { id: 'op-1', nama: 'Bahan Baku Utama', kategori: 'Beras, Lauk, Sayur', nominal: 4500000, tipe: 'operasional' },
    { id: 'op-2', nama: 'Gas dan Listrik', kategori: 'Biaya Utilitas', nominal: 350000, tipe: 'operasional' },
    { id: 'op-3', nama: 'Pemasaran', kategori: 'Ads/Flyer', nominal: 200000, tipe: 'operasional' },
    { id: 'op-4', nama: 'Buffer 15%', kategori: 'Dana Darurat (Rekomendasi AI)', nominal: 757000, tipe: 'operasional' },
  ],
  targetPenjualanHarian: 60,
  untungPerBulan: 1800000,
  aiStatusLabel: 'WAJAR',
  aiStatusDescription: 'Modal awalmu berada dalam benchmark UMKM sejenis di area Bandung Selatan.',
  aiInsight:
    'Modal awalmu cukup realistis untuk skala mikro. Namun, alokasi Bahan Baku mencapai 75% dari biaya operasional. Cobalah mencari supplier grosir untuk meningkatkan margin keuntungan sebesar 5–8%.',
};

export const INITIAL_BPLAN = {
  id: 'bp-001',
  userId: 'u-audrey-001',
  namaUsaha: 'Dapur Bunda Sari',
  tagline: 'Makan enak, harga bersahabat',
  pemilikName: 'Audrey',
  jenisUsaha: 'produk',
  kategoriBisnis: 'Kuliner',
  targetPelanggan: 'Pekerja kantor usia 25–35 tahun di area Buah Batu, Bandung dengan daya beli menengah.',
  targetModel: 'b2c',
  caraJualMode: 'keduanya',
  distribusiMode: 'sendiri',
  saluranUtama: ['whatsapp', 'instagram'],
  caraJualCatatan: 'Jangkauan pemasaran fokus pada 1 kelurahan sekitar.',
  jamBuka: '08:00',
  jamTutup: '20:00',
  kapasitasHarian: 50,
  satuanKapasitas: 'Porsi',
  pengirimanMode: 'keduanya',
  operasionalCatatan: 'Pesanan bisa diambil sendiri dan diantar.',
  modalAwal: 2000000,
  untungPerBulan: 2000000,
  bepBulan: 4,
  updatedAt: '2026-12-19',
};

export const INITIAL_LEGAL_DOCS = [
  {
    key: 'nib',
    title: 'NIB (Nomor Induk Berusaha)',
    subtitle: 'Izin dasar usaha melalui OSS RBA',
    prioritas: 'Utama',
    status: 'On Progres',
    portalUrl: 'https://oss.go.id/',
    portalLabel: 'Lanjut ke Portal OSS',
    fileName: null,
    notes: 'Lengkapi data lokasi usaha sebelum menerbitkan sertifikat NIB.',
    steps: [
      { label: 'Pendaftaran Akun OSS', status: 'done' },
      { label: 'Verifikasi Data Profil', status: 'done' },
      { label: 'Input Data Usaha & Lokasi', status: 'active' },
      { label: 'Penerbitan Sertifikat NIB', status: 'pending' },
    ],
  },
  {
    key: 'npwp',
    title: 'NPWP Badan/Pribadi',
    subtitle: 'Belum diajukan',
    prioritas: 'Pendukung',
    status: 'Belum diajukan',
    portalUrl: 'https://ereg.pajak.go.id/',
    portalLabel: 'Buka Portal Pajak',
    fileName: null,
    notes: 'Gunakan NIK yang sudah terpadankan sebagai NPWP pribadi untuk usaha mikro.',
  },
  {
    key: 'rekening',
    title: 'Rekening Bisnis',
    subtitle: 'Efisienkan pembukuan Anda',
    prioritas: 'Pendukung',
    status: 'On Progres',
    portalUrl: '',
    portalLabel: '',
    fileName: null,
    notes: 'Pisahkan rekening pribadi dan usaha agar arus kas mudah dicatat.',
  },
  {
    key: 'khusus',
    title: 'Dokumen Khusus: Kuliner',
    subtitle: 'PIRT & Halal MUI',
    prioritas: 'Khusus',
    status: 'On Progres',
    portalUrl: 'https://ptsp.halal.go.id/',
    portalLabel: 'Buka Portal Halal',
    fileName: null,
    notes: 'Sertifikasi Halal self-declare tersedia gratis bagi UMKM kuliner mikro.',
  },
];

export const INITIAL_PERSIAPAN_BUKA = {
  stockItems: [
    { key: 'ayam', name: 'Ayam Potong', current: 20, target: 50, unit: 'kg' },
    { key: 'beras', name: 'Beras Premium', current: 100, target: 100, unit: 'kg' },
    { key: 'minyak', name: 'Minyak Goreng', current: 5, target: 20, unit: 'L' },
  ],
  aiRecommendation:
    'Permintaan Ayam Geprek diprediksi naik 25% hari Jumat ini. Kami sarankan tambah stok ayam 15kg lagi.',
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
      active: true,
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

export const INITIAL_ROADMAP_STATE = {
  userId: 'u-audrey-001',
  currentStage: 3,
  completionPct: 60,
  completedStages: ['1', '2'],
  updatedAt: '2026-12-19',
};

export const INITIAL_OPPORTUNITY_AREAS = [
  {
    id: 'area-buah-batu',
    name: 'Kecamatan Buah Batu',
    region: 'Bandung, Jawa Barat',
    category: 'Kuliner',
    kepadatan: 'Tinggi',
    kompetitor: 'Sedang',
    potensi: 'A+',
    peluangTitle: 'Peluang: Cloud Kitchen',
    peluangDesc: 'Pertumbuhan pesat pemesanan online di area kampus dan perkantoran sekitar Buah Batu.',
    mapX: 48,
    mapY: 50,
    tips: [
      'Fokus paket makan siang hemat Rp15rb–Rp25rb untuk mahasiswa & pekerja.',
      'Manfaatkan jam sibuk 11.30–13.30 dengan sistem pre-order H-1.',
    ],
  },
  {
    id: 'area-telkom',
    name: 'Kawasan Telkom University',
    region: 'Bojongsoang, Bandung',
    category: 'Kuliner',
    kepadatan: 'Tinggi',
    kompetitor: 'Tinggi',
    potensi: 'A',
    peluangTitle: 'Peluang: Katering Kos Harian',
    peluangDesc: 'Ribuan mahasiswa rantau mencari langganan makan sehat dan terjangkau.',
    mapX: 28,
    mapY: 32,
    tips: [
      'Tawarkan langganan mingguan agar arus kas stabil.',
      'Promosikan di grup komunitas mahasiswa dan kos-kosan.',
    ],
  },
  {
    id: 'area-ciwastra',
    name: 'Area Ciwastra & Margahayu',
    region: 'Bandung Timur',
    category: 'Jasa',
    kepadatan: 'Sedang',
    kompetitor: 'Rendah',
    potensi: 'A',
    peluangTitle: 'Peluang: Laundry & Antar Jemput',
    peluangDesc: 'Perumahan padat pekerja muda dengan kebutuhan jasa rumah tangga praktis.',
    mapX: 73,
    mapY: 62,
    tips: [
      'Sediakan layanan antar-jemput gratis radius 2 km.',
      'Gunakan WhatsApp Business untuk notifikasi pesanan otomatis.',
    ],
  },
  {
    id: 'area-dago',
    name: 'Koridor Dago Atas',
    region: 'Bandung Utara',
    category: 'Fashion',
    kepadatan: 'Tinggi',
    kompetitor: 'Sedang',
    potensi: 'B+',
    peluangTitle: 'Peluang: Apparel Lokal & Aksesoris',
    peluangDesc: 'Arus wisatawan akhir pekan tinggi dengan minat produk kreatif lokal.',
    mapX: 66,
    mapY: 28,
    tips: [
      'Tonjolkan cerita brand lokal dan foto produk dengan cahaya alami.',
      'Kolaborasi pop-up weekend bersama kedai kopi sekitar.',
    ],
  },
];

export const INITIAL_FORUM_THREADS = [
  {
    id: 'th-1',
    userId: 'u-keisya',
    authorName: 'Keisya Nurarang',
    authorBusiness: 'Toko Kelontong Sejahtera',
    roleBadge: 'CALON PEMILIK',
    category: 'Umum',
    content: 'Tips mengelola stok barang di toko kelontong biar ga mubazir? Ada rekomendasi pencatatan sederhana buat pemula?',
    tags: ['#TipsUMKM', '#ManajemenStok'],
    mediaUrls: [],
    linkUrl: null,
    pollOptions: null,
    userVotedOptionId: null,
    likesCount: 12,
    isLiked: false,
    isBookmarked: false,
    commentsCount: 2,
    createdAt: '2 jam yang lalu',
    comments: [
      {
        id: 'cm-1',
        threadId: 'th-1',
        authorName: 'Bu Sari Dewi',
        authorRole: 'PEMILIK',
        content: 'Mulai pakai metode FIFO (barang masuk duluan dijual duluan) dan catat barang yang paling laku tiap minggu ya!',
        createdAt: '1 jam yang lalu',
      },
      {
        id: 'cm-2',
        threadId: 'th-1',
        authorName: 'Audrey Abraham',
        authorRole: 'CALON PEMILIK',
        content: 'Ikut nyimak kak, saya juga lagi siapin stok awal.',
        createdAt: '30 menit yang lalu',
      },
    ],
  },
  {
    id: 'th-2',
    userId: 'u-siti',
    authorName: 'Siti Aminah',
    authorBusiness: 'Dapur Siti',
    roleBadge: 'PEMILIK',
    category: 'Kuliner',
    content: 'Peluang bisnis kuliner rumahan di tahun 2026 masih sangat terbuka! Kunci suksesnya: foto produk pakai cahaya alami dan sistem pre-order agar bahan baku tidak terbuang.',
    tags: ['#KulinerLokal', '#DigitalisasiUMKM'],
    mediaUrls: [],
    linkUrl: null,
    pollOptions: null,
    userVotedOptionId: null,
    likesCount: 34,
    isLiked: true,
    isBookmarked: true,
    commentsCount: 1,
    createdAt: '2 jam yang lalu',
    comments: [
      {
        id: 'cm-3',
        threadId: 'th-2',
        authorName: 'Budi Santoso',
        authorRole: 'CALON PEMILIK',
        content: 'Setuju banget bu, pre-order bikin modal lebih aman di awal.',
        createdAt: '45 menit yang lalu',
      },
    ],
  },
  {
    id: 'th-3',
    userId: 'u-budi',
    authorName: 'Budi Santoso',
    authorBusiness: 'Rencana Butik Lokal',
    roleBadge: 'CALON PEMILIK',
    category: 'Fashion',
    content: 'Apa tempat rekomendasi pilihan untuk bidang fashion di Bandung Selatan?',
    tags: ['#Fashion', '#Polling'],
    mediaUrls: [],
    linkUrl: null,
    pollOptions: [
      { id: 'po-1', label: 'Bojongsoang', votes: 19 },
      { id: 'po-2', label: 'Cileunyi', votes: 57 },
      { id: 'po-3', label: 'Cibiru', votes: 24 },
    ],
    userVotedOptionId: null,
    likesCount: 67,
    isLiked: false,
    isBookmarked: false,
    commentsCount: 0,
    createdAt: '28 menit yang lalu',
    comments: [],
  },
];

export const INITIAL_CHAT_MESSAGES = [
  {
    id: 'chat-welcome',
    role: 'bot',
    text: 'Halo Audrey! Saya asisten AI UMKM Pintar. Ada yang bisa saya bantu untuk optimasi rencana bisnis Anda hari ini?',
    timestamp: '09:00',
    card: null,
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Progres Roadmap 60%',
    body: 'Kamu tinggal selesaikan Tahap 3 untuk membentuk Mini Business Plan!',
    time: '5 menit lalu',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Tips Legalitas',
    body: 'Pastikan data lokasi usaha di OSS sudah sesuai sebelum menerbitkan NIB.',
    time: '2 jam lalu',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Diskusi Populer',
    body: 'Siti Aminah membagikan tips peluang kuliner rumahan 2026.',
    time: 'Kemarin',
    read: true,
  },
];

export const DAILY_TIPS = [
  'Selalu catat pengeluaran terkecil sekalipun untuk menjaga arus kas tetap sehat.',
  'Gunakan sistem pre-order di 2 minggu pertama agar modal bahan baku tidak mengendap.',
  'Foto produk dengan cahaya jendela pagi dapat meningkatkan daya tarik pembeli hingga 40%.',
];

export const FAQ_ITEMS = [
  {
    q: 'Bagaimana cara mendapatkan rekomendasi usaha yang akurat?',
    a: 'Isi 5 pertanyaan singkat di halaman Quiz Onboarding sesuai modal, minat, pengalaman, waktu, dan lokasi usahamu.',
  },
  {
    q: 'Apakah dokumen NIB wajib untuk usaha rumahan?',
    a: 'Sangat disarankan! NIB gratis di OSS dan memudahkan akses program bantuan pemerintah serta pembiayaan bank.',
  },
  {
    q: 'Kapan saya bisa upgrade ke Pemilik UMKM?',
    a: 'Kamu bisa upgrade kapan saja dari halaman Profil atau setelah menyelesaikan seluruh 5 tahap Roadmap.',
  },
];
