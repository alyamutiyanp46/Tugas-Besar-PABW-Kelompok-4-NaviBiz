import { useState } from 'react';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { TopBar } from '../../../shared/components/AppHeader';
import { Input, Textarea } from '../../../shared/components/Field';
import { useAuth } from '../../auth/context/AuthContext';
import { sendReport } from '../../../shared/services/reportService';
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
    const [openIndex, setOpenIndex] = useState(0);
    const { user } = useAuth();
    const [reportForm, setReportForm] = useState({
        reporterName: user?.name ?? '',
        reporterEmail: user?.email ?? '',
        category: 'bug',
        subject: '',
        message: '',
    });
    const [reportState, setReportState] = useState({ sending: false, error: '', success: '' });
    const submitReport = async (event) => {
        event.preventDefault();
        setReportState({ sending: true, error: '', success: '' });
        try {
            await sendReport({
                ...reportForm,
                reporterRole: 'konsumen',
                reporterPhone: user?.phone || undefined,
                pageUrl: typeof window !== 'undefined' ? window.location.hash || window.location.pathname : undefined,
            });
            setReportState({ sending: false, error: '', success: 'Laporan terkirim. Tim NaviBiz akan meninjaunya.' });
            setReportForm((prev) => ({ ...prev, subject: '', message: '' }));
        }
        catch (error) {
            setReportState({ sending: false, error: error.message || 'Gagal mengirim laporan.', success: '' });
        }
    };
    return (<div className="page">
      <TopBar title="Pusat Bantuan"/>

      <main className="page-content">
        <div className="subpage-card">
          <div className="row" style={{ marginBottom: 10 }}>
            <span className="state__icon" style={{ width: 48, height: 48 }}>
              <Icon name="support_agent" size={24}/>
            </span>
            <div>
              <p className="weight-bold text-md">Ada yang bisa kami bantu?</p>
              <p className="text-xs text-secondary">Pertanyaan yang sering diajukan</p>
            </div>
          </div>
          {FAQS.map((faq, index) => {
            const open = openIndex === index;
            return (<div className="faq-item" key={faq.q}>
                <button type="button" className="faq-item__q" aria-expanded={open} onClick={() => setOpenIndex(open ? null : index)}>
                  <span>{faq.q}</span>
                  <Icon name={open ? 'expand_less' : 'expand_more'} size={20}/>
                </button>
                {open && <p className="faq-item__a">{faq.a}</p>}
              </div>);
        })}
        </div>

        <form className="subpage-card" onSubmit={submitReport}>
          <p className="weight-bold text-md" style={{ marginBottom: 6 }}>
            Laporkan Masalah
          </p>
          <p className="text-sm text-secondary" style={{ marginBottom: 10, lineHeight: 1.6 }}>
            Kirim bug, keluhan, atau saran. Laporan masuk ke Admin &amp; Pemerintah NaviBiz.
          </p>
          <div className="form-grid">
            <Input label="Nama pelapor" requiredMark value={reportForm.reporterName} onChange={(event) => setReportForm({ ...reportForm, reporterName: event.target.value })} autoComplete="name"/>
            <Input label="Email" type="email" requiredMark value={reportForm.reporterEmail} onChange={(event) => setReportForm({ ...reportForm, reporterEmail: event.target.value })} autoComplete="email"/>
            <div className="field">
              <label className="field-label" htmlFor="konsumen-report-category">Kategori<span className="required">*</span></label>
              <select id="konsumen-report-category" className="field-input" value={reportForm.category} onChange={(event) => setReportForm({ ...reportForm, category: event.target.value })}>
                <option value="bug">Bug / aplikasi error</option>
                <option value="complaint">Keluhan layanan</option>
                <option value="suggestion">Saran perbaikan</option>
                <option value="other">Lainnya</option>
              </select>
            </div>
            <Input label="Judul laporan" requiredMark maxLength={150} placeholder="Contoh: Pesanan tidak muncul" value={reportForm.subject} onChange={(event) => setReportForm({ ...reportForm, subject: event.target.value })}/>
            <Textarea label="Pesan" requiredMark minLength={10} maxLength={3000} showCounter rows={4} placeholder="Jelaskan masalah atau saranmu..." value={reportForm.message} onChange={(event) => setReportForm({ ...reportForm, message: event.target.value })}/>
          </div>
          {reportState.error && (<p className="field-error" role="alert" style={{ marginTop: 8 }}>
              <Icon name="error" size={14}/>
              {reportState.error}
            </p>)}
          {reportState.success && (<p role="status" style={{ marginTop: 8, color: 'var(--color-success, #15803D)', fontSize: 13 }}>
              {reportState.success}
            </p>)}
          <div style={{ marginTop: 14 }}>
            <Button type="submit" size="lg" block icon="send" loading={reportState.sending}>
              Kirim Laporan
            </Button>
          </div>
        </form>

        <div className="subpage-card">
          <p className="weight-bold text-md" style={{ marginBottom: 6 }}>
            Masih butuh bantuan?
          </p>
          <p className="text-sm text-secondary" style={{ marginBottom: 6, lineHeight: 1.6 }}>
            Hubungi tim dukungan NaviBiz melalui email berikut.
          </p>
          <p className="weight-semibold text-sm" style={{ marginBottom: 14 }}>navibizsupport@gmail.com</p>
          <div className="stack" style={{ gap: 10 }}>
            <Button variant="outline" block icon="mail" onClick={() => window.open('https://mail.google.com/mail/?view=cm&fs=1&to=navibizsupport@gmail.com', '_blank', 'noopener,noreferrer')}>
              Email Dukungan
            </Button>
          </div>
        </div>
      </main>
    </div>);
}
