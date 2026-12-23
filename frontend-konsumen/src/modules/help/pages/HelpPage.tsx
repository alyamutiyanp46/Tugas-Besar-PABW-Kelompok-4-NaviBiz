import { useState } from 'react';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { TopBar } from '../../../shared/components/AppHeader';
import { useToast } from '../../../shared/context/ToastContext';

const FAQS = [
  {
    q: 'Bagaimana cara memesan produk dari UMKM?',
    a: 'Cari UMKM di Beranda atau menu Cari, buka detail UMKM, pilih produk, tentukan varian, lalu tekan Tambah Keranjang atau Beli Langsung.',
  },
  {
    q: 'Apa saja metode pembayaran yang tersedia?',
    a: 'Saat ini NaviBiz mendukung QRIS, Transfer Bank, dan COD (bayar tunai saat pesanan diterima).',
  },
  {
    q: 'Bagaimana cara melacak pesanan saya?',
    a: 'Buka menu Pesanan, pilih pesanan yang sedang aktif, lalu tekan Lacak Pesanan untuk melihat status dan estimasi kedatangan.',
  },
  {
    q: 'Bagaimana cara membatalkan pesanan?',
    a: 'Pesanan yang masih berstatus Diproses dapat dibatalkan dari halaman Tracking Pesanan melalui tombol Batalkan Pesanan.',
  },
  {
    q: 'Apakah UMKM di NaviBiz sudah terverifikasi?',
    a: 'UMKM yang menampilkan lencana UMKM Terverifikasi telah melalui proses pengecekan dokumen oleh tim NaviBiz.',
  },
];

/** Sub-halaman profil — Pusat Bantuan. */
export default function HelpPage() {
  const { toast } = useToast();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="page">
      <TopBar title="Pusat Bantuan" />

      <main className="page-content">
        <div className="subpage-card">
          <div className="row" style={{ marginBottom: 10 }}>
            <span className="state__icon" style={{ width: 48, height: 48 }}>
              <Icon name="support_agent" size={24} />
            </span>
            <div>
              <p className="weight-bold text-md">Ada yang bisa kami bantu?</p>
              <p className="text-xs text-secondary">Pertanyaan yang sering diajukan</p>
            </div>
          </div>
          {FAQS.map((faq, index) => {
            const open = openIndex === index;
            return (
              <div className="faq-item" key={faq.q}>
                <button
                  type="button"
                  className="faq-item__q"
                  aria-expanded={open}
                  onClick={() => setOpenIndex(open ? null : index)}
                >
                  <span>{faq.q}</span>
                  <Icon name={open ? 'expand_less' : 'expand_more'} size={20} />
                </button>
                {open && <p className="faq-item__a">{faq.a}</p>}
              </div>
            );
          })}
        </div>

        <div className="subpage-card">
          <p className="weight-bold text-md" style={{ marginBottom: 6 }}>
            Masih butuh bantuan?
          </p>
          <p className="text-sm text-secondary" style={{ marginBottom: 14, lineHeight: 1.6 }}>
            Hubungi tim dukungan NaviBiz melalui kanal berikut.
          </p>
          <div className="stack" style={{ gap: 10 }}>
            <Button
              variant="outline"
              block
              icon="mail"
              onClick={() => toast('Email dukungan: bantuan@navibiz.id')}
            >
              Email Dukungan
            </Button>
            <Button
              variant="secondary"
              block
              icon="chat"
              onClick={() => toast('Live chat akan tersedia setelah backend terhubung.')}
            >
              Live Chat
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
