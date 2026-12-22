import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { useAuth } from '../../auth/context/AuthContext';

/** Screen 1 — Landing / onboarding (Figma hal. 1). */
export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) navigate('/beranda', { replace: true });
  }, [isAuthenticated, navigate]);

  return (
    <div className="landing">
      <div className="landing__hero">
        <span className="landing__logo">
          <Icon name="storefront" size={36} filled />
        </span>
        <span className="landing__brand">NaviBiz</span>
        <span className="landing__rating">
          <Icon name="star" size={14} filled />
          Rating 5.0
        </span>

        <div className="landing__illustration" aria-hidden="true">
          <span className="landing__illustration-ring" />
          <span className="landing__illustration-card">
            <Icon name="location_on" size={56} filled />
          </span>
        </div>
      </div>

      <section className="landing__sheet">
        <span className="landing__verified">
          <span className="landing__verified-icon">
            <Icon name="verified" size={18} filled />
          </span>
          UMKM Terverifikasi
        </span>
        <h1 className="landing__title">Temukan UMKM Lokal di Sekitarmu</h1>
        <p className="landing__desc">
          Cari toko, lihat menu, cek harga, dan pesan langsung dari UMKM lokal di sekitarmu.
        </p>
        <div className="landing__actions">
          <Button size="lg" block onClick={() => navigate('/daftar')}>
            Daftar Sekarang
          </Button>
          <Button size="lg" variant="secondary" block onClick={() => navigate('/masuk')}>
            Masuk
          </Button>
        </div>
        <p className="landing__footer">NaviBiz • UMKM Ecosystem 2024</p>
      </section>
    </div>
  );
}
