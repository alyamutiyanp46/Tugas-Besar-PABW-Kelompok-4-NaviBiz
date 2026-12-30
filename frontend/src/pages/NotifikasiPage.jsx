import { useEffect, useState } from 'react';
import { AppContainer, PageHeader, BottomNav, Badge, LoadingState, ErrorState } from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

export function NotifikasiPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    calonPemilikService
      .markAllNotificationsRead()
      .then(setItems)
      .catch((err) => setError(err?.message || 'Gagal memuat notifikasi.'));
  };

  useEffect(load, []);

  return (
    <AppContainer>
      <PageHeader title="Notifikasi" backTo="/dashboard" />
      <main className="nb-main-content">
        {error && <ErrorState description={error} onRetry={load} />}
        {!error && !items && <LoadingState message="Memuat notifikasi..." />}
        {items?.length === 0 && <p className="text-muted text-center">Belum ada notifikasi.</p>}
        {items?.map((item) => (
          <div key={item.id} className="bplan-info-box stack-2">
            <div className="row-between">
              <strong className="text-sm">{item.title}</strong>
              <Badge variant="neutral">{item.time}</Badge>
            </div>
            <p className="m-0">{item.body}</p>
          </div>
        ))}
      </main>
      <BottomNav />
    </AppContainer>
  );
}