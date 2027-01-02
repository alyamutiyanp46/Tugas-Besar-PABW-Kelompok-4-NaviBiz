import { Controller, Get, Query } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

const EXTRA_AREAS = [
  { id: 'area-dipatiukur', name: 'Dipatiukur & Sekitar ITB', region: 'Coblong, Bandung', category: 'Kuliner', kepadatan: 'Tinggi', kompetitor: 'Tinggi', potensi: 'A', peluang_title: 'Peluang: Minuman & Snack Kekinian', peluang_desc: 'Area ramai mahasiswa dari pagi hingga malam dengan daya beli fleksibel.', map_x: 60, map_y: 26, tips: ['Siapkan menu cepat saji di bawah Rp20rb untuk pembelian impulsif.', 'Aktifkan promo bundling jam sore (15.00–18.00).'] },
  { id: 'area-gedebage', name: 'Sentra Thrift Gedebage', region: 'Bandung Timur', category: 'Thrift', kepadatan: 'Tinggi', kompetitor: 'Tinggi', potensi: 'A+', peluang_title: 'Peluang: Kurasi & Reseller Thrift', peluang_desc: 'Pusat grosir & pemburu barang preloved terbesar di Bandung.', map_x: 80, map_y: 68, tips: ['Fokus kurasi jaket/knitwear grade A agar margin lebih tinggi.', 'Foto ulang dengan pencahayaan studio mini untuk dijual online.'] },
  { id: 'area-gasibu', name: 'Koridor Gasibu & Cisangkuy', region: 'Bandung Tengah', category: 'Thrift', kepadatan: 'Tinggi', kompetitor: 'Sedang', potensi: 'A', peluang_title: 'Peluang: Pop-up Market Weekend', peluang_desc: 'Pengunjung olahraga pagi & keluarga antusias dengan booth thrift estetik.', map_x: 54, map_y: 36, tips: ['Bawa rak portable berisi item pilihan terbaik dengan harga transparan.', 'Sediakan pembayaran QRIS agar transaksi cepat.'] },
  { id: 'area-cihampelas', name: 'Area Cihampelas', region: 'Bandung Utara', category: 'Thrift', kepadatan: 'Tinggi', kompetitor: 'Sedang', potensi: 'A', peluang_title: 'Peluang: Thrift Streetwear & Denim', peluang_desc: 'Trafik wisatawan lokal dan mahasiswa pencari outfit unik sangat konsisten.', map_x: 30, map_y: 28, tips: ['Tonjolkan konsep mix-and-match lengkap per outfit.', 'Promosikan drop mingguan lewat Reels & TikTok Live.'] },
  { id: 'area-kiaracondong', name: 'Kawasan Kiaracondong', region: 'Bandung Tengah-Timur', category: 'Retail', kepadatan: 'Tinggi', kompetitor: 'Sedang', potensi: 'A+', peluang_title: 'Peluang: Toko Kelontong Modern', peluang_desc: 'Hunian padat dan dekat stasiun dengan kebutuhan barang harian berulang.', map_x: 68, map_y: 50, tips: ['Sediakan paket sembako hemat & pesan cepat via WhatsApp.', 'Atur stok barang fast-moving dengan metode FIFO.'] },
  { id: 'area-buahbatu-regency', name: 'Buah Batu Regency & Terusan', region: 'Bandung Selatan', category: 'Retail', kepadatan: 'Sedang', kompetitor: 'Rendah', potensi: 'A', peluang_title: 'Peluang: Minimarket & Kebutuhan Rumah', peluang_desc: 'Kompleks perumahan berkembang dengan kompetitor retail kecil masih jarang.', map_x: 40, map_y: 74, tips: ['Tambahkan layanan antar gratis untuk belanja minimal Rp50rb.', 'Buka dari jam 06.30 untuk menangkap pembeli kebutuhan pagi.'] },
  { id: 'area-soekarno-hatta', name: 'Koridor Soekarno-Hatta', region: 'Bandung Timur-Selatan', category: 'Retail', kepadatan: 'Tinggi', kompetitor: 'Sedang', potensi: 'B+', peluang_title: 'Peluang: Grosir & Aksesoris Harian', peluang_desc: 'Jalur utama pekerja komuter yang cocok untuk toko retail serba ada.', map_x: 56, map_y: 78, tips: ['Pastikan papan nama jelas dan akses parkir motor mudah.', 'Fokus produk harian praktis yang dicari pengguna jalan.'] },
  { id: 'area-riau', name: 'Jalan Riau (RE Martadinata)', region: 'Bandung Wetan', category: 'Fashion', kepadatan: 'Tinggi', kompetitor: 'Tinggi', potensi: 'A+', peluang_title: 'Peluang: Butik & Factory Outlet', peluang_desc: 'Destinasi belanja fashion ikonik dengan segmen menengah hingga atas.', map_x: 74, map_y: 36, tips: ['Bangun identitas visual etalase yang rapi & fotogenik.', 'Sediakan layanan pre-order ukuran khusus.'] },
  { id: 'area-braga', name: 'Area Braga & Asia Afrika', region: 'Bandung Pusat', category: 'Fashion', kepadatan: 'Tinggi', kompetitor: 'Sedang', potensi: 'B+', peluang_title: 'Peluang: Fashion Kasual & Merchandise', peluang_desc: 'Kawasan wisata kota tua ramai pengunjung muda.', map_x: 38, map_y: 44, tips: ['Tawarkan kemasan eksklusif cocok untuk oleh-oleh.', 'Aktifkan katalog Instagram Shopping.'] },
  { id: 'area-antapani', name: 'Kawasan Antapani', region: 'Bandung Tengah-Timur', category: 'Jasa', kepadatan: 'Tinggi', kompetitor: 'Sedang', potensi: 'A', peluang_title: 'Peluang: Servis & Jasa Kebersihan', peluang_desc: 'Klaster keluarga muda dengan demand tinggi untuk jasa bersih rumah.', map_x: 82, map_y: 42, tips: ['Berikan paket langganan bulanan agar order berulang.', 'Tampilkan testimoni pelanggan lokal.'] },
  { id: 'area-setiabudi', name: 'Area Setiabudi', region: 'Bandung Utara', category: 'Jasa', kepadatan: 'Sedang', kompetitor: 'Rendah', potensi: 'B+', peluang_title: 'Peluang: Jasa Desain & Fotografi', peluang_desc: 'Banyak villa, kafe, dan UMKM wisata yang membutuhkan konten visual rutin.', map_x: 20, map_y: 22, tips: ['Tawarkan paket foto konten bulanan untuk pemilik kafe lokal.', 'Siapkan portofolio ringkas dalam tautan PDF/Instagram.'] },
  { id: 'area-ciumbuleuit', name: 'Koridor Ciumbuleuit', region: 'Bandung Utara', category: 'Kecantikan', kepadatan: 'Sedang', kompetitor: 'Rendah', potensi: 'A', peluang_title: 'Peluang: Nail Art & Studio Kecantikan', peluang_desc: 'Mahasiswi & pekerja kreatif mencari layanan perawatan estetik dengan janji temu.', map_x: 44, map_y: 20, tips: ['Gunakan sistem booking slot via WhatsApp.', 'Berikan diskon kunjungan pertama.'] },
  { id: 'area-pasteur', name: 'Area Pasteur & Sukajadi', region: 'Bandung Barat-Utara', category: 'Kecantikan', kepadatan: 'Tinggi', kompetitor: 'Sedang', potensi: 'A', peluang_title: 'Peluang: Reseller Skincare & Salon Mini', peluang_desc: 'Akses strategis dekat pusat belanja dengan minat produk BPOM tinggi.', map_x: 22, map_y: 46, tips: ['Pastikan semua produk memiliki nomor izin BPOM aktif.', 'Edukasi pelanggan lewat review singkat.'] },
];

@Controller('opportunities')
export class OpportunitiesController {
  constructor(private readonly supabase: SupabaseService) {}

  @Get()
  async list(@Query('category') category = 'Umum', @Query('search') search = '') {
    const { data } = await this.supabase.admin.from('opportunity_areas').select('*');
    const byId = new Map<string, any>();
    [...EXTRA_AREAS, ...(data || [])].forEach((a) => byId.set(a.id, a));

    const q = (search || '').trim().toLowerCase();
    const cat = (category || 'Umum').trim().toLowerCase();

    const filtered = Array.from(byId.values())
      .filter((a) => {
        const catOk = cat === 'umum' || String(a.category).toLowerCase() === cat;
        const qOk =
          !q ||
          String(a.name).toLowerCase().includes(q) ||
          String(a.region || '').toLowerCase().includes(q) ||
          String(a.peluang_title || '').toLowerCase().includes(q);
        return catOk && qOk;
      })
      .map((a) => ({
        id: a.id,
        name: a.name,
        region: a.region,
        category: a.category,
        kepadatan: a.kepadatan,
        kompetitor: a.kompetitor,
        potensi: a.potensi,
        peluangTitle: a.peluang_title,
        peluangDesc: a.peluang_desc,
        mapX: a.map_x,
        mapY: a.map_y,
        tips: a.tips || [],
      }));

    return { success: true, data: filtered };
  }
}
