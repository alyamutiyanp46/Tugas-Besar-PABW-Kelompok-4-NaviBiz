import { useState } from 'react';
import { ChevronDown, ChevronUp, Headset, Mail, Send } from 'lucide-react';
import { AppContainer, PageHeader, BottomNav, Card } from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';
import { FAQ_ITEMS } from '../services/mockData.js';
import { sendReport } from '../services/reportService.js';

const SUPPORT_EMAIL = 'navibizsupport@gmail.com';
const CATEGORY_OPTIONS = [
  ['bug', 'Bug / aplikasi error'],
  ['complaint', 'Keluhan layanan'],
  ['suggestion', 'Saran perbaikan'],
  ['other', 'Lainnya'],
];

export function BantuanPage() {
  const { user } = useAuth();
  const [openIndex, setOpenIndex] = useState(0);
  const [reportForm, setReportForm] = useState({
    reporterName: user?.name || '',
    reporterEmail: user?.email || '',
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
        reporterRole: 'calon_pemilik_umkm',
        reporterPhone: user?.phone || undefined,
        pageUrl: typeof window !== 'undefined' ? window.location.hash || window.location.pathname : undefined,
      });
      setReportState({ sending: false, error: '', success: 'Laporan terkirim. Tim NaviBiz akan meninjaunya.' });
      setReportForm((prev) => ({ ...prev, subject: '', message: '' }));
    } catch (error) {
      setReportState({ sending: false, error: error.message || 'Gagal mengirim laporan.', success: '' });
    }
  };

  const mailSubject = encodeURIComponent('Bantuan Calon Pemilik UMKM - NaviBiz');
  const mailBody = encodeURIComponent(
    `Halo Tim Dukungan NaviBiz,\n\nSaya ${user?.name || 'pengguna'} (Calon Pemilik UMKM). Saya membutuhkan bantuan terkait:\n\nTerima kasih.`,
  );
  const mailtoHref = `mailto:${SUPPORT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;

  return (
    <AppContainer>
      <PageHeader title="Pusat Bantuan" backTo="/profil" />
      <main className="nb-main-content stack-4">
        <Card>
          <div className="row-center" style={{ gap: 12, marginBottom: 12 }}>
            <span
              className="profile-group-icon"
              style={{ background: 'var(--color-primary-50)', color: 'var(--color-primary-500)' }}
            >
              <Headset size={20} strokeWidth={1.9} />
            </span>
            <div>
              <strong style={{ display: 'block', fontSize: 'var(--text-base)' }}>Ada yang bisa kami bantu?</strong>
              <span className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>Pertanyaan yang sering diajukan</span>
            </div>
          </div>

          {FAQ_ITEMS.map((item, i) => (
            <div key={item.q} style={{ borderTop: i ? '1px solid var(--color-border, #eef2f7)' : 0 }}>
              <button
                type="button"
                aria-expanded={openIndex === i}
                onClick={() => setOpenIndex(openIndex === i ? -1 : i)}
                style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '14px 0', border: 0, background: 'none', color: 'inherit', font: 'inherit', fontWeight: 600, textAlign: 'left', cursor: 'pointer' }}
              >
                <span className="text-sm">{item.q}</span>
                {openIndex === i ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openIndex === i && (
                <p className="text-muted m-0" style={{ paddingBottom: 14, fontSize: 'var(--text-sm)', lineHeight: 1.55 }}>
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </Card>

        <Card>
          <form onSubmit={submitReport} className="stack-3">
            <div>
              <strong style={{ display: 'block', fontSize: 'var(--text-base)', marginBottom: 4 }}>
                Laporkan Masalah
              </strong>
              <p className="text-muted m-0" style={{ fontSize: 'var(--text-sm)', lineHeight: 1.5 }}>
                Kirim bug, keluhan, atau saran. Laporan masuk ke Admin & Pemerintah NaviBiz.
              </p>
            </div>

            <div className="stack-2" style={{ gap: 8 }}>
              <label htmlFor="calon-report-name" style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Nama pelapor</label>
              <input
                id="calon-report-name"
                required
                value={reportForm.reporterName}
                onChange={(e) => setReportForm({ ...reportForm, reporterName: e.target.value })}
                style={{ minHeight: 44, padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border, #dbe3ee)', fontSize: 'var(--text-sm)' }}
              />
            </div>

            <div className="stack-2" style={{ gap: 8 }}>
              <label htmlFor="calon-report-email" style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Email</label>
              <input
                id="calon-report-email"
                type="email"
                required
                value={reportForm.reporterEmail}
                onChange={(e) => setReportForm({ ...reportForm, reporterEmail: e.target.value })}
                style={{ minHeight: 44, padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border, #dbe3ee)', fontSize: 'var(--text-sm)' }}
              />
            </div>

            <div className="stack-2" style={{ gap: 8 }}>
              <label htmlFor="calon-report-category" style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Kategori</label>
              <select
                id="calon-report-category"
                value={reportForm.category}
                onChange={(e) => setReportForm({ ...reportForm, category: e.target.value })}
                style={{ minHeight: 44, padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border, #dbe3ee)', fontSize: 'var(--text-sm)', background: 'var(--color-white)' }}
              >
                {CATEGORY_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>

            <div className="stack-2" style={{ gap: 8 }}>
              <label htmlFor="calon-report-subject" style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Judul laporan</label>
              <input
                id="calon-report-subject"
                required
                maxLength={150}
                placeholder="Contoh: Quiz tidak bisa disimpan"
                value={reportForm.subject}
                onChange={(e) => setReportForm({ ...reportForm, subject: e.target.value })}
                style={{ minHeight: 44, padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border, #dbe3ee)', fontSize: 'var(--text-sm)' }}
              />
            </div>

            <div className="stack-2" style={{ gap: 8 }}>
              <label htmlFor="calon-report-message" style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Pesan</label>
              <textarea
                id="calon-report-message"
                required
                minLength={10}
                maxLength={3000}
                rows={4}
                placeholder="Jelaskan masalah atau saranmu..."
                value={reportForm.message}
                onChange={(e) => setReportForm({ ...reportForm, message: e.target.value })}
                style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border, #dbe3ee)', fontSize: 'var(--text-sm)', fontFamily: 'inherit' }}
              />
            </div>

            {reportState.error && <p role="alert" className="m-0" style={{ color: 'var(--color-danger, #c53030)', fontSize: 'var(--text-sm)' }}>{reportState.error}</p>}
            {reportState.success && <p role="status" className="m-0" style={{ color: 'var(--color-success, #15803d)', fontSize: 'var(--text-sm)' }}>{reportState.success}</p>}

            <button
              type="submit"
              disabled={reportState.sending}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', minHeight: 44,
                padding: '10px 16px', borderRadius: 'var(--radius-md)', border: 'none',
                background: 'var(--color-primary-500)', color: '#fff', fontSize: 'var(--text-sm)', fontWeight: 600,
                cursor: reportState.sending ? 'not-allowed' : 'pointer', opacity: reportState.sending ? 0.6 : 1,
              }}
            >
              <Send size={17} strokeWidth={2} />
              <span>{reportState.sending ? 'Mengirim...' : 'Kirim Laporan'}</span>
            </button>
          </form>
        </Card>

        <Card>
          <div className="stack-3">
            <div>
              <strong style={{ display: 'block', fontSize: 'var(--text-base)', marginBottom: 4 }}>
                Masih butuh bantuan?
              </strong>
              <p className="text-muted m-0" style={{ fontSize: 'var(--text-sm)', lineHeight: 1.5 }}>
                Hubungi tim dukungan NaviBiz melalui email berikut.
              </p>
            </div>

            <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)', wordBreak: 'break-all' }}>
              {SUPPORT_EMAIL}
            </strong>

            <a
              href={mailtoHref}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                width: '100%',
                minHeight: 44,
                padding: '10px 16px',
                borderRadius: 'var(--radius-md)',
                border: '1.5px solid var(--color-primary-500)',
                background: 'var(--color-white)',
                color: 'var(--color-primary-600)',
                fontSize: 'var(--text-sm)',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              <Mail size={18} strokeWidth={2} />
              <span>Email Dukungan</span>
            </a>
          </div>
        </Card>
      </main>
      <BottomNav />
    </AppContainer>
  );
}