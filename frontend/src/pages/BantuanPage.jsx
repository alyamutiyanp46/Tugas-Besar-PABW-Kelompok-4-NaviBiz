import { useState } from 'react';
import { ChevronDown, ChevronUp, Headset, Mail } from 'lucide-react';
import { AppContainer, PageHeader, BottomNav, Card } from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';
import { FAQ_ITEMS } from '../services/mockData.js';

const SUPPORT_EMAIL = 'navibizsupport@gmail.com';

export function BantuanPage() {
  const { user } = useAuth();
  const [openIndex, setOpenIndex] = useState(0);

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