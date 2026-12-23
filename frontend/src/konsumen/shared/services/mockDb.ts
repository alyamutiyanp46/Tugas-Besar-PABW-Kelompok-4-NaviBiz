/**
 * Mock database bersama (hanya dipakai bila USE_MOCK = true).
 * Berisi data contoh + state in-memory yang meniru persistensi backend.
 * Service tiap module membaca/menulis state di sini.
 */
import type {
  Address,
  AppNotification,
  AuthSession,
  Category,
  DeliveryMethod,
  Order,
  Paginated,
  PaymentMethod,
  Product,
  ProfileSettings,
  Promo,
  RegisterInput,
  Review,
  Umkm,
  User,
} from '../types/entities';

export const mockUser: User = {
  id: 'usr_001',
  name: 'Budi Setiawan',
  email: 'budi.setiawan@example.com',
  phone: '81234567890',
  location: 'Bandung, Jawa Barat',
  avatarUrl: null,
  role: 'konsumen',
  stats: { totalOrders: 24, favorites: 12, rewardPoints: 850 },
};

export const mockCategories: Category[] = [
  { id: 'makanan', name: 'Makanan', icon: 'restaurant', tone: 'cyan' },
  { id: 'jasa', name: 'Jasa', icon: 'handyman', tone: 'purple' },
  { id: 'kerajinan', name: 'Kerajinan', icon: 'palette', tone: 'blue' },
  { id: 'lainnya', name: 'Lainnya', icon: 'more_horiz', tone: 'gray' },
];

export const mockPromo: Promo = {
  id: 'promo_001',
  badge: 'PROMO HARI INI',
  title: 'Diskon 50% Warung Bu Siti',
  subtitle: 'Khusus pengguna baru NaviBiz',
};

export const mockUmkms: Umkm[] = [
  {
    id: 'umkm_001',
    name: 'Kopi Kenangan Rakyat',
    category: 'Makanan',
    rating: 4.8,
    reviewCount: 120,
    distanceKm: 0.8,
    area: 'Sudirman',
    address: 'Jl. Kenangan No. 12, Jakarta',
    openNow: true,
    hours: '08:00 - 22:00',
    phone: '+62 812-3456-789',
    priceRange: 'Rp 18.000 - 35.000',
    tags: ['KOPI', 'CEPAT SAJI'],
    description:
      'Kedai kopi lokal dengan racikan kopi Nusantara, camilan rumahan, dan harga bersahabat untuk menemani harimu.',
    imageIcon: 'local_cafe',
    accent: '#dbeafe',
  },
  {
    id: 'umkm_002',
    name: 'Bengkel Mandiri Jaya',
    category: 'Jasa',
    rating: 4.5,
    reviewCount: 86,
    distanceKm: 1.2,
    area: 'Bendungan Hilir',
    address: 'Jl. Bendungan Hilir Raya No. 8, Jakarta',
    openNow: true,
    hours: '08:00 - 18:00',
    phone: '+62 811-2233-4455',
    priceRange: 'Rp 25.000 - 150.000',
    tags: ['SERVIS', 'BAN'],
    description:
      'Melayani servis motor, ganti oli, tambal ban, dan pengecekan berkala dengan mekanik berpengalaman.',
    imageIcon: 'build',
    accent: '#ede9fe',
  },
  {
    id: 'umkm_003',
    name: 'Laundry Express',
    category: 'Jasa',
    rating: 4.9,
    reviewCount: 210,
    distanceKm: 1.5,
    area: 'Tanah Abang',
    address: 'Jl. Tanah Abang II No. 21, Jakarta',
    openNow: true,
    hours: '07:00 - 21:00',
    phone: '+62 813-9988-7766',
    priceRange: 'Rp 10.000 / kg',
    tags: ['CUCI', 'SETRIKA'],
    description:
      'Layanan cuci kiloan ekspres selesai 1 hari, wangi tahan lama, dengan antar jemput gratis area sekitar.',
    imageIcon: 'local_laundry_service',
    accent: '#e0ecff',
  },
  {
    id: 'umkm_004',
    name: 'Ayam Geprek Juara',
    category: 'Kuliner',
    rating: 4.8,
    reviewCount: 154,
    distanceKm: 0.8,
    area: 'Merdeka',
    address: 'Jl. Merdeka No. 45, Bandung',
    openNow: true,
    hours: '10:00 - 21:00',
    phone: '+62 812-7777-8888',
    priceRange: 'Rp 15.000 - 35.000',
    tags: ['PEDAS', 'AYAM'],
    description:
      'Ayam geprek sambal bawang khas dengan nasi hangat, lalapan segar, dan level pedas pilihan.',
    imageIcon: 'restaurant',
    accent: '#fef3c7',
  },
  {
    id: 'umkm_005',
    name: 'Kopi Janji Manis',
    category: 'Kafe',
    rating: 4.6,
    reviewCount: 98,
    distanceKm: 1.2,
    area: 'Sudirman',
    address: 'Jl. Sudirman No. 12, Bandung',
    openNow: false,
    hours: '09:00 - 21:00',
    phone: '+62 815-1212-3434',
    priceRange: 'Rp 18.000 - 45.000',
    tags: ['KAFE', 'PASTRY'],
    description: 'Kafe minimalis dengan kopi susu gula aren, pastry butter, dan ruang nyaman untuk bekerja.',
    imageIcon: 'coffee',
    accent: '#ddd6fe',
  },
  {
    id: 'umkm_006',
    name: 'Warung Bu Siti',
    category: 'Makanan',
    rating: 4.7,
    reviewCount: 76,
    distanceKm: 1.0,
    area: 'Sukajadi',
    address: 'Jl. Sukajadi No. 3, Bandung',
    openNow: true,
    hours: '07:00 - 20:00',
    phone: '+62 812-0000-1111',
    priceRange: 'Rp 10.000 - 25.000',
    tags: ['WARUNG', 'RUMAHAN'],
    description: 'Masakan rumahan harian dengan porsi pas dan harga ramah kantong.',
    imageIcon: 'soup_kitchen',
    accent: '#fee2e2',
  },
  {
    id: 'umkm_007',
    name: 'Batik Sejahtera',
    category: 'Kerajinan',
    rating: 4.9,
    reviewCount: 64,
    distanceKm: 2.1,
    area: 'Braga',
    address: 'Jl. Braga No. 17, Bandung',
    openNow: true,
    hours: '09:00 - 20:00',
    phone: '+62 819-5555-6666',
    priceRange: 'Rp 120.000 - 450.000',
    tags: ['BATIK', 'FASHION'],
    description: 'Koleksi batik tulis dan cap modern dari pengrajin lokal, tersedia dalam berbagai model.',
    imageIcon: 'checkroom',
    accent: '#e0ecff',
  },
  {
    id: 'umkm_008',
    name: 'Keripik Tempe Bu Sri',
    category: 'Makanan',
    rating: 4.6,
    reviewCount: 52,
    distanceKm: 0.6,
    area: 'Sukajadi',
    address: 'Jl. Cihampelas No. 9, Bandung',
    openNow: true,
    hours: '08:00 - 19:00',
    phone: '+62 813-2222-3333',
    priceRange: 'Rp 15.000 - 40.000',
    tags: ['OLEH-OLEH', 'RENYAH'],
    description: 'Keripik tempe tipis renyah dengan bumbu rempah pilihan, cocok untuk oleh-oleh.',
    imageIcon: 'bakery_dining',
    accent: '#fef3c7',
  },
  {
    id: 'umkm_009',
    name: 'Toko Serba Ada Makmur',
    category: 'Lainnya',
    rating: 4.7,
    reviewCount: 41,
    distanceKm: 1.4,
    area: 'Cicendo',
    address: 'Jl. Cicendo No. 22, Bandung',
    openNow: true,
    hours: '07:00 - 21:00',
    phone: '+62 812-4444-5555',
    priceRange: 'Rp 15.000 - 95.000',
    tags: ['SEMBAKO', 'KEBUTUHAN'],
    description:
      'Toko kelontong lengkap menyediakan sembako, kebutuhan rumah tangga, dan paket hemat untuk keluarga.',
    imageIcon: 'storefront',
    accent: '#e0ecff',
  },
];

const kopiOptionGroups = [
  {
    id: 'size',
    label: 'Ukuran',
    required: true,
    values: [
      { id: 'regular', label: 'Reguler', priceDelta: 0 },
      { id: 'large', label: 'Large', priceDelta: 5000 },
    ],
  },
  {
    id: 'sugar',
    label: 'Sugar Level',
    required: true,
    values: [
      { id: 'normal', label: 'Normal', priceDelta: 0 },
      { id: 'less-sugar', label: 'Less Sugar', priceDelta: 0 },
      { id: 'no-sugar', label: 'No Sugar', priceDelta: 0 },
    ],
  },
  {
    id: 'ice',
    label: 'Ice Level',
    required: true,
    values: [
      { id: 'normal-ice', label: 'Normal Ice', priceDelta: 0 },
      { id: 'less-ice', label: 'Less Ice', priceDelta: 0 },
      { id: 'no-ice', label: 'No Ice', priceDelta: 0 },
    ],
  },
];

export const mockProducts: Product[] = [
  {
    id: 'prod_001',
    umkmId: 'umkm_001',
    name: 'Kopi Susu Gula Aren',
    description:
      'Nikmati perpaduan sempurna biji kopi pilihan dengan susu segar dan manisnya gula aren asli. Tekstur creamy dan rasa yang balance, cocok untuk menemani produktivitasmu hari ini.',
    price: 22000,
    rating: 4.8,
    reviewCount: 120,
    imageIcon: 'local_cafe',
    accent: '#dbeafe',
    featured: true,
    optionGroups: kopiOptionGroups,
  },
  {
    id: 'prod_002',
    umkmId: 'umkm_001',
    name: 'Croissant Butter',
    description: 'Pastry renyah dengan aroma butter premium yang menggoda, dipanggang setiap pagi.',
    price: 22000,
    rating: 4.7,
    reviewCount: 48,
    imageIcon: 'bakery_dining',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [],
  },
  {
    id: 'prod_003',
    umkmId: 'umkm_001',
    name: 'Es Kopi Pandan',
    description: 'Perpaduan kopi robusta dengan sirup pandan yang segar dan aroma harum.',
    price: 20000,
    rating: 4.6,
    reviewCount: 35,
    imageIcon: 'emoji_food_beverage',
    accent: '#e0ecff',
    featured: true,
    optionGroups: kopiOptionGroups,
  },
  {
    id: 'prod_004',
    umkmId: 'umkm_004',
    name: 'Ayam Geprek Sambal Bawang',
    description: 'Ayam goreng krispi digeprek dengan sambal bawang pedas, disajikan bersama nasi hangat dan lalapan.',
    price: 20000,
    rating: 4.8,
    reviewCount: 90,
    imageIcon: 'restaurant',
    accent: '#fee2e2',
    featured: true,
    optionGroups: [
      {
        id: 'level',
        label: 'Level Pedas',
        required: true,
        values: [
          { id: 'lvl-1', label: 'Level 1', priceDelta: 0 },
          { id: 'lvl-3', label: 'Level 3', priceDelta: 0 },
          { id: 'lvl-5', label: 'Level 5', priceDelta: 2000 },
        ],
      },
    ],
  },
  {
    id: 'prod_005',
    umkmId: 'umkm_005',
    name: 'Kopi Susu Gula Aren',
    description: 'Kopi susu khas dengan manis legit gula aren asli, diseduh dari biji arabika pilihan.',
    price: 18000,
    rating: 4.6,
    reviewCount: 64,
    imageIcon: 'local_cafe',
    accent: '#ddd6fe',
    featured: true,
    optionGroups: kopiOptionGroups,
  },
  {
    id: 'prod_006',
    umkmId: 'umkm_002',
    name: 'Servis Motor Lengkap',
    description:
      'Paket servis menyeluruh mulai dari pengecekan mesin, kelistrikan, hingga penyetelan rem oleh mekanik berpengalaman.',
    price: 35000,
    rating: 4.6,
    reviewCount: 54,
    imageIcon: 'build',
    accent: '#ede9fe',
    featured: true,
    optionGroups: [
      {
        id: 'paket',
        label: 'Paket Servis',
        required: true,
        values: [
          { id: 'ringan', label: 'Servis Ringan', priceDelta: 0 },
          { id: 'besar', label: 'Servis Besar', priceDelta: 50000 },
        ],
      },
    ],
  },
  {
    id: 'prod_007',
    umkmId: 'umkm_002',
    name: 'Ganti Oli Mesin',
    description:
      'Penggantian oli mesin dengan pilihan oli mineral atau sintetik, termasuk pengecekan ringan dan penyetelan mesin.',
    price: 45000,
    rating: 4.5,
    reviewCount: 38,
    imageIcon: 'oil_barrel',
    accent: '#e0ecff',
    featured: true,
    optionGroups: [
      {
        id: 'oli',
        label: 'Jenis Oli',
        required: true,
        values: [
          { id: 'mineral', label: 'Oli Mineral', priceDelta: 0 },
          { id: 'sintetik', label: 'Oli Sintetik', priceDelta: 30000 },
        ],
      },
    ],
  },
  {
    id: 'prod_008',
    umkmId: 'umkm_002',
    name: 'Tambal Ban Tubeless',
    description:
      'Perbaikan ban tubeless bocor dengan cepat dan rapi, siap dipakai kembali tanpa perlu ganti ban.',
    price: 20000,
    rating: 4.4,
    reviewCount: 27,
    imageIcon: 'tire_repair',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [],
  },
  {
    id: 'prod_009',
    umkmId: 'umkm_003',
    name: 'Cuci Setrika Kiloan',
    description:
      'Layanan cuci dan setrika kiloan dengan deterjen wangi, pilihan paket berat serta layanan reguler atau ekspres.',
    price: 10000,
    rating: 4.8,
    reviewCount: 132,
    imageIcon: 'local_laundry_service',
    accent: '#e0ecff',
    featured: true,
    optionGroups: [
      {
        id: 'berat',
        label: 'Berat',
        required: true,
        values: [
          { id: '1kg', label: '1 kg', priceDelta: 0 },
          { id: '3kg', label: '3 kg', priceDelta: 20000 },
          { id: '5kg', label: '5 kg', priceDelta: 40000 },
        ],
      },
      {
        id: 'layanan',
        label: 'Layanan',
        required: true,
        values: [
          { id: 'reguler', label: 'Reguler', priceDelta: 0 },
          { id: 'ekspres', label: 'Ekspres', priceDelta: 5000 },
        ],
      },
    ],
  },
  {
    id: 'prod_010',
    umkmId: 'umkm_003',
    name: 'Laundry Kiloan 2.5 kg',
    description:
      'Paket laundry kiloan 2,5 kg sudah termasuk cuci, setrika, dan pewangi, selesai dalam 1 hari.',
    price: 25000,
    rating: 4.8,
    reviewCount: 76,
    imageIcon: 'local_laundry_service',
    accent: '#ddd6fe',
    featured: true,
    optionGroups: [
      {
        id: 'layanan',
        label: 'Layanan',
        required: true,
        values: [
          { id: 'reguler', label: 'Reguler', priceDelta: 0 },
          { id: 'ekspres', label: 'Ekspres', priceDelta: 5000 },
        ],
      },
    ],
  },
  {
    id: 'prod_011',
    umkmId: 'umkm_003',
    name: 'Cuci Sepatu',
    description:
      'Pembersihan sepatu menyeluruh mulai dari upper, midsole, hingga tali, dikerjakan manual agar aman untuk berbagai bahan.',
    price: 35000,
    rating: 4.7,
    reviewCount: 45,
    imageIcon: 'cleaning_services',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [],
  },
  {
    id: 'prod_012',
    umkmId: 'umkm_003',
    name: 'Setrika Saja',
    description:
      'Layanan setrika kiloan untuk pakaian yang sudah dicuci, rapi dan wangi dengan pilihan paket berat.',
    price: 7000,
    rating: 4.6,
    reviewCount: 30,
    imageIcon: 'iron',
    accent: '#fee2e2',
    featured: true,
    optionGroups: [
      {
        id: 'berat',
        label: 'Berat',
        required: true,
        values: [
          { id: '1kg', label: '1 kg', priceDelta: 0 },
          { id: '3kg', label: '3 kg', priceDelta: 14000 },
        ],
      },
    ],
  },
  {
    id: 'prod_013',
    umkmId: 'umkm_004',
    name: 'Ayam Geprek Keju',
    description:
      'Ayam geprek sambal bawang dengan lelehan keju melimpah, disajikan bersama nasi hangat dan lalapan segar.',
    price: 25000,
    rating: 4.8,
    reviewCount: 74,
    imageIcon: 'restaurant',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [
      {
        id: 'level',
        label: 'Level Pedas',
        required: true,
        values: [
          { id: 'lvl-1', label: 'Level 1', priceDelta: 0 },
          { id: 'lvl-3', label: 'Level 3', priceDelta: 0 },
          { id: 'lvl-5', label: 'Level 5', priceDelta: 2000 },
        ],
      },
    ],
  },
  {
    id: 'prod_014',
    umkmId: 'umkm_004',
    name: 'Es Teh Manis',
    description: 'Es teh manis segar dengan gula asli, teman makan paling pas untuk menu pedas.',
    price: 5000,
    rating: 4.6,
    reviewCount: 58,
    imageIcon: 'local_drink',
    accent: '#e0ecff',
    featured: true,
    optionGroups: [
      {
        id: 'es',
        label: 'Level Es',
        required: true,
        values: [
          { id: 'normal', label: 'Normal Ice', priceDelta: 0 },
          { id: 'less', label: 'Less Ice', priceDelta: 0 },
          { id: 'no', label: 'No Ice', priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: 'prod_015',
    umkmId: 'umkm_005',
    name: 'Matcha Latte',
    description:
      'Matcha premium diseduh dengan susu segar, tersedia pilihan ukuran, level gula, dan level es.',
    price: 24000,
    rating: 4.7,
    reviewCount: 42,
    imageIcon: 'emoji_food_beverage',
    accent: '#e0ecff',
    featured: true,
    optionGroups: kopiOptionGroups,
  },
  {
    id: 'prod_016',
    umkmId: 'umkm_005',
    name: 'Croissant Butter',
    description: 'Pastry renyah dengan aroma butter premium yang menggoda, dipanggang setiap pagi.',
    price: 20000,
    rating: 4.6,
    reviewCount: 31,
    imageIcon: 'bakery_dining',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [],
  },
  {
    id: 'prod_017',
    umkmId: 'umkm_006',
    name: 'Nasi Rames Komplit',
    description:
      'Nasi hangat dengan aneka lauk rumahan pilihan, sayur, dan sambal khas Warung Bu Siti.',
    price: 15000,
    rating: 4.8,
    reviewCount: 61,
    imageIcon: 'rice_bowl',
    accent: '#fee2e2',
    featured: true,
    optionGroups: [
      {
        id: 'lauk',
        label: 'Pilihan Lauk',
        required: true,
        values: [
          { id: 'ayam', label: 'Ayam Goreng', priceDelta: 0 },
          { id: 'telur', label: 'Telur Balado', priceDelta: 0 },
          { id: 'ikan', label: 'Ikan Goreng', priceDelta: 3000 },
        ],
      },
    ],
  },
  {
    id: 'prod_018',
    umkmId: 'umkm_006',
    name: 'Soto Ayam',
    description:
      'Soto ayam kuah bening dengan suwiran ayam, tauge, dan telur, disajikan hangat bersama nasi.',
    price: 14000,
    rating: 4.7,
    reviewCount: 47,
    imageIcon: 'soup_kitchen',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [
      {
        id: 'nasi',
        label: 'Tambahan',
        required: true,
        values: [
          { id: 'tanpa', label: 'Tanpa Nasi', priceDelta: 0 },
          { id: 'nasi', label: 'Dengan Nasi', priceDelta: 3000 },
        ],
      },
    ],
  },
  {
    id: 'prod_019',
    umkmId: 'umkm_006',
    name: 'Es Jeruk Peras',
    description: 'Perasan jeruk segar dengan es batu dan sedikit gula, menyejukkan setelah makan.',
    price: 6000,
    rating: 4.5,
    reviewCount: 22,
    imageIcon: 'local_drink',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [
      {
        id: 'es',
        label: 'Level Es',
        required: true,
        values: [
          { id: 'normal', label: 'Normal Ice', priceDelta: 0 },
          { id: 'less', label: 'Less Ice', priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: 'prod_020',
    umkmId: 'umkm_007',
    name: 'Kemeja Batik Modern Slim Fit',
    description:
      'Kemeja batik tulis dengan potongan modern slim fit, bahan adem dan nyaman dipakai harian maupun acara resmi.',
    price: 185000,
    rating: 4.8,
    reviewCount: 33,
    imageIcon: 'checkroom',
    accent: '#e0ecff',
    featured: true,
    optionGroups: [
      {
        id: 'ukuran',
        label: 'Ukuran',
        required: true,
        values: [
          { id: 's', label: 'S', priceDelta: 0 },
          { id: 'm', label: 'M', priceDelta: 0 },
          { id: 'l', label: 'L', priceDelta: 0 },
          { id: 'xl', label: 'XL', priceDelta: 10000 },
        ],
      },
    ],
  },
  {
    id: 'prod_021',
    umkmId: 'umkm_007',
    name: 'Kain Batik Tulis',
    description:
      'Kain batik tulis motif klasik dari pengrajin lokal, cocok untuk bahan kemeja, dress, atau koleksi.',
    price: 250000,
    rating: 4.9,
    reviewCount: 21,
    imageIcon: 'texture',
    accent: '#ddd6fe',
    featured: true,
    optionGroups: [
      {
        id: 'ukuran',
        label: 'Ukuran',
        required: true,
        values: [
          { id: '2m', label: '2 Meter', priceDelta: 0 },
          { id: '3m', label: '3 Meter', priceDelta: 100000 },
        ],
      },
    ],
  },
  {
    id: 'prod_022',
    umkmId: 'umkm_007',
    name: 'Tote Bag Batik',
    description:
      'Tote bag kanvas dengan aksen batik pilihan, praktis untuk belanja maupun kegiatan sehari-hari.',
    price: 75000,
    rating: 4.7,
    reviewCount: 18,
    imageIcon: 'shopping_bag',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [],
  },
  {
    id: 'prod_023',
    umkmId: 'umkm_008',
    name: 'Keripik Tempe Original 250g',
    description:
      'Keripik tempe tipis renyah dengan bumbu rempah pilihan, tersedia level original hingga extra pedas.',
    price: 18000,
    rating: 4.6,
    reviewCount: 28,
    imageIcon: 'bakery_dining',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [
      {
        id: 'level',
        label: 'Level Pedas',
        required: true,
        values: [
          { id: 'original', label: 'Original', priceDelta: 0 },
          { id: 'pedas', label: 'Pedas', priceDelta: 0 },
          { id: 'extra', label: 'Extra Pedas', priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: 'prod_024',
    umkmId: 'umkm_008',
    name: 'Keripik Tempe Balado 250g',
    description: 'Keripik tempe renyah dengan bumbu balado manis pedas yang bikin ketagihan.',
    price: 20000,
    rating: 4.7,
    reviewCount: 19,
    imageIcon: 'bakery_dining',
    accent: '#fee2e2',
    featured: true,
    optionGroups: [],
  },
  {
    id: 'prod_025',
    umkmId: 'umkm_008',
    name: 'Paket Oleh-oleh 3 Rasa',
    description:
      'Paket hemat berisi tiga rasa keripik tempe dalam satu kemasan, cocok untuk oleh-oleh.',
    price: 55000,
    rating: 4.8,
    reviewCount: 14,
    imageIcon: 'redeem',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [],
  },
  {
    id: 'prod_026',
    umkmId: 'umkm_009',
    name: 'Paket Sembako Hemat',
    description:
      'Paket kebutuhan pokok berisi beras, minyak, gula, dan mi instan dengan harga lebih hemat.',
    price: 85000,
    rating: 4.7,
    reviewCount: 23,
    imageIcon: 'inventory_2',
    accent: '#e0ecff',
    featured: true,
    optionGroups: [
      {
        id: 'paket',
        label: 'Paket',
        required: true,
        values: [
          { id: 'hemat', label: 'Paket Hemat', priceDelta: 0 },
          { id: 'lengkap', label: 'Paket Lengkap', priceDelta: 40000 },
        ],
      },
    ],
  },
  {
    id: 'prod_027',
    umkmId: 'umkm_009',
    name: 'Beras Pandan Wangi 5kg',
    description: 'Beras pandan wangi premium 5 kg, pulen dan harum saat dimasak.',
    price: 72000,
    rating: 4.6,
    reviewCount: 15,
    imageIcon: 'rice_bowl',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [],
  },
  {
    id: 'prod_028',
    umkmId: 'umkm_009',
    name: 'Minyak Goreng 2L',
    description:
      'Minyak goreng kemasan 2 liter, jernih dan tahan panas untuk kebutuhan masak harian.',
    price: 34000,
    rating: 4.5,
    reviewCount: 12,
    imageIcon: 'oil_barrel',
    accent: '#fef3c7',
    featured: true,
    optionGroups: [],
  },
];

export const mockAddresses: Address[] = [
  {
    id: 'addr_001',
    label: 'Rumah',
    recipient: 'Budi Santoso',
    phone: '081234567890',
    street: 'Jl. Merdeka No. 45, Kecamatan Sukajadi',
    city: 'Kota Bandung',
    province: 'Jawa Barat',
    postalCode: '40162',
    isPrimary: true,
  },
  {
    id: 'addr_002',
    label: 'Kantor',
    recipient: 'Budi Setiawan',
    phone: '081234567890',
    street: 'Jl. Asia Afrika No. 8, Kecamatan Sumur Bandung',
    city: 'Kota Bandung',
    province: 'Jawa Barat',
    postalCode: '40111',
    isPrimary: false,
  },
];

export const mockPaymentMethods: PaymentMethod[] = [
  { id: 'qris', label: 'QRIS', description: 'Bayar cepat dengan scan QR dari e-wallet atau mobile banking', icon: 'qr_code_2' },
  { id: 'transfer', label: 'Transfer Bank', description: 'Transfer ke rekening resmi NaviBiz', icon: 'account_balance' },
  { id: 'cod', label: 'COD', description: 'Bayar tunai saat pesanan diterima', icon: 'payments' },
];

export const mockDeliveryMethods: DeliveryMethod[] = [
  { id: 'pickup', label: 'Ambil Sendiri', description: 'Ambil pesanan di lokasi UMKM', icon: 'storefront', fee: 0 },
  { id: 'delivery', label: 'Diantar', description: 'Diantar ke alamat tujuan', icon: 'local_shipping', fee: 10000 },
];

export const mockOrders: Order[] = [
  {
    id: 'ord_001',
    code: '#NB-9921',
    invoiceNo: 'INV/20231024/001',
    status: 'diproses',
    statusLabel: 'DIPROSES',
    items: [
      {
        productId: 'prod_001',
        name: 'Kopi Susu Gula Aren',
        umkmName: 'Kopi Kenangan Rakyat',
        quantity: 1,
        unitPrice: 22000,
        imageIcon: 'local_cafe',
      },
    ],
    subtotal: 22000,
    shipping: 10000,
    discount: 5000,
    total: 27000,
    paymentMethod: 'qris',
    deliveryMethod: 'delivery',
    address: mockAddresses[0],
    createdAt: '2024-05-12T10:15:00+07:00',
    etaText: '15 - 20 Menit lagi',
    timeline: [
      { title: 'Pesanan dikonfirmasi', description: 'Pesanan sudah dikonfirmasi oleh sistem', time: '10:15 WIB', state: 'done' },
      { title: 'Sedang disiapkan oleh UMKM', description: 'Penjual sedang menyiapkan pesananmu', time: '10:30 WIB', state: 'active' },
      { title: 'Dalam pengiriman', description: 'Kurir sedang menuju lokasimu', state: 'upcoming' },
      { title: 'Tiba di tujuan', description: 'Estimasi 11:15 WIB', state: 'upcoming' },
    ],
    courier: {
      name: 'Budi Darmawan',
      vehicle: 'Honda Vario',
      plate: 'B 1234 UM',
      rating: 4.9,
      deliveries: 500,
    },
  },
  {
    id: 'ord_002',
    code: '#NB-8802',
    status: 'dikirim',
    statusLabel: 'DALAM PENGIRIMAN',
    items: [
      {
        productId: 'prod_004',
        name: 'Ayam Geprek Sambal Bawang',
        umkmName: 'Ayam Geprek Juara',
        quantity: 2,
        unitPrice: 20000,
        imageIcon: 'restaurant',
      },
    ],
    subtotal: 40000,
    shipping: 10000,
    discount: 0,
    total: 50000,
    paymentMethod: 'cod',
    deliveryMethod: 'delivery',
    address: mockAddresses[0],
    createdAt: '2024-05-12T09:00:00+07:00',
    etaText: '10 Menit lagi',
    timeline: [
      { title: 'Pesanan dikonfirmasi', description: 'Pesanan sudah dikonfirmasi oleh sistem', time: '09:00 WIB', state: 'done' },
      { title: 'Diproses', description: 'Pesanan sedang dikemas', time: '09:10 WIB', state: 'done' },
      { title: 'Dalam pengiriman', description: 'Kurir sedang menuju lokasimu', time: '09:25 WIB', state: 'active' },
      { title: 'Tiba di tujuan', description: 'Estimasi 09:50 WIB', state: 'upcoming' },
    ],
  },
  {
    id: 'ord_003',
    code: '#NB-7731',
    status: 'selesai',
    statusLabel: 'SELESAI',
    items: [
      {
        productId: 'prod_010',
        name: 'Laundry Kiloan 2.5 kg',
        umkmName: 'Laundry Express',
        quantity: 1,
        unitPrice: 25000,
        imageIcon: 'local_laundry_service',
      },
    ],
    subtotal: 25000,
    shipping: 0,
    discount: 0,
    total: 25000,
    paymentMethod: 'qris',
    deliveryMethod: 'pickup',
    createdAt: '2024-05-12T08:00:00+07:00',
    timeline: [
      { title: 'Pesanan dikonfirmasi', description: 'Pesanan sudah dikonfirmasi', state: 'done' },
      { title: 'Selesai', description: 'Pesanan telah diterima', state: 'done' },
    ],
  },
  {
    id: 'ord_004',
    code: '#NB-7720',
    status: 'selesai',
    statusLabel: 'SELESAI',
    items: [
      {
        productId: 'prod_005',
        name: 'Kopi Susu Gula Aren',
        umkmName: 'Kopi Janji Manis',
        quantity: 1,
        unitPrice: 18000,
        imageIcon: 'local_cafe',
      },
    ],
    subtotal: 18000,
    shipping: 8000,
    discount: 0,
    total: 26000,
    paymentMethod: 'transfer',
    deliveryMethod: 'delivery',
    createdAt: '2024-01-22T14:00:00+07:00',
    timeline: [
      { title: 'Pesanan dikonfirmasi', description: 'Pesanan sudah dikonfirmasi', state: 'done' },
      { title: 'Selesai', description: 'Pesanan telah diterima', state: 'done' },
    ],
  },
  {
    id: 'ord_005',
    code: '#NB-7710',
    status: 'dibatalkan',
    statusLabel: 'DIBATALKAN',
    items: [
      {
        productId: 'prod_002',
        name: 'Croissant Butter',
        umkmName: 'Kopi Kenangan Rakyat',
        quantity: 1,
        unitPrice: 22000,
        imageIcon: 'bakery_dining',
      },
    ],
    subtotal: 22000,
    shipping: 10000,
    discount: 0,
    total: 32000,
    paymentMethod: 'qris',
    deliveryMethod: 'delivery',
    createdAt: '2024-01-10T11:00:00+07:00',
    timeline: [{ title: 'Dibatalkan', description: 'Pesanan dibatalkan oleh pembeli', state: 'done' }],
  },
];

export const mockNotifications: AppNotification[] = [
  {
    id: 'notif_001',
    type: 'order',
    title: 'Pesanan Diproses',
    body: "Pesanan #NB-8821 (Kopi Susu Gula Aren) dari UMKM 'Kopi Jendela' sedang disiapkan oleh penjual.",
    timeAgo: 'Baru Saja',
    read: false,
    actionLabel: 'Lacak Pesanan',
    actionHref: '/pesanan/ord_001/lacak',
    icon: 'shopping_bag',
  },
  {
    id: 'notif_002',
    type: 'promo',
    title: 'Promo Spesial Untukmu!',
    body: "Dapatkan diskon 20% di 'Keripik Tempe Bu Sri'. Klik untuk klaim voucher terbatas!",
    timeAgo: '10 Menit Lalu',
    read: false,
    actionLabel: 'Lihat Promo',
    actionHref: '/umkm/umkm_008',
    icon: 'local_offer',
  },
  {
    id: 'notif_003',
    type: 'product',
    title: 'Harga Spesial untuk Produk Favoritmu',
    body: "Es Kopi Susu Gula Aren di 'Kopi Kenangan Rakyat' sedang diskon 15% hari ini.",
    timeAgo: '2 Jam Lalu',
    read: false,
    actionLabel: 'Lihat Produk',
    actionHref: '/umkm/umkm_001',
    icon: 'sell',
  },
  {
    id: 'notif_004',
    type: 'product',
    title: 'Produk Baru Tersedia',
    body: "UMKM 'Batik Sejahtera' baru saja merilis koleksi Kemeja Batik Modern Slim Fit.",
    timeAgo: '5 Jam Lalu',
    read: false,
    actionLabel: 'Lihat Produk',
    actionHref: '/umkm/umkm_007',
    icon: 'inventory_2',
  },
  {
    id: 'notif_005',
    type: 'order',
    title: 'Pesanan Selesai',
    body: 'Hore! Pesanan #NB-7720 telah sampai tujuan. Jangan lupa berikan ulasan terbaikmu!',
    timeAgo: 'Kemarin',
    read: true,
    actionLabel: 'Beri Ulasan',
    actionHref: '/pesanan',
    icon: 'check_circle',
  },
];

export const mockReviews: Review[] = [
  {
    id: 'rev_001',
    authorName: 'Aditya Pratama',
    authorColor: '#bfdbfe',
    rating: 5,
    timeAgo: '2 hari yang lalu',
    body: 'Kopinya enak, gula arennya pas nggak terlalu manis. Pengiriman juga cepat.',
  },
  {
    id: 'rev_002',
    authorName: 'Siska Wulandari',
    authorColor: '#ddd6fe',
    rating: 4,
    timeAgo: '1 minggu yang lalu',
    body: 'Tempatnya nyaman dan baristanya ramah. Pastry butter-nya wajib dicoba.',
  },
];

export const mockSettings: ProfileSettings = {
  pushOrderUpdates: true,
  pushPromos: true,
  darkMode: false,
  language: 'id',
};

/* ============================================================
   STATE MOCK (in-memory, meniru persistensi backend)
   ============================================================ */

export interface MockAccount {
  user: User;
  password: string;
}

export interface MockState {
  session: AuthSession | null;
  addresses: Address[];
  orders: Order[];
  notifications: AppNotification[];
  favorites: Set<string>;
  settings: ProfileSettings;
  currentUser: User;
  accounts: MockAccount[];
  pendingRegistration?: { input: RegisterInput; code: string };
}

export const mockState: MockState = {
  session: null,
  addresses: [...mockAddresses],
  orders: [...mockOrders],
  notifications: [...mockNotifications],
  favorites: new Set(['umkm_001']),
  settings: { ...mockSettings },
  currentUser: { ...mockUser },
  accounts: [{ user: { ...mockUser }, password: 'password123' }],
};

/* ============================================================
   HELPERS
   ============================================================ */

export function paginate<T>(items: T[], page = 1, pageSize = 10): Paginated<T> {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, pageSize);
  const start = (safePage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    page: safePage,
    pageSize: safeSize,
    total: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / safeSize)),
  };
}

export function clone<T>(value: T): T {
  return structuredClone(value);
}

export function withFavorite(umkm: Umkm): Umkm {
  return { ...umkm, isFavorite: mockState.favorites.has(umkm.id) };
}
