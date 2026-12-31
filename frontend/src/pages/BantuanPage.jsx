import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { AppContainer, PageHeader, BottomNav, Card } from '../shared/components/index.js';
import { FAQ_ITEMS } from '../services/mockData.js';

export function BantuanPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <AppContainer>
      <PageHeader title="Pusat Bantuan" backTo="/profil" />
      <main className="nb-main-content">
        <Card>
          <div className="row-center" style={{ gap: 12, marginBottom: 12 }}>
            <span className="profile-group-icon"><HelpCircle size={20} /></span>
            <div>
              <strong style={{ display: 'block' }}>Ada yang bisa kami bantu?</strong>
              <span className="text-muted">Pertanyaan yang sering diajukan</span>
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
              {openIndex === i && <p className="text-muted m-0" style={{ paddingBottom: 14 }}>{item.a}</p>}
            </div>
          ))}
        </Card>
      </main>
      <BottomNav />
    </AppContainer>
  );
}