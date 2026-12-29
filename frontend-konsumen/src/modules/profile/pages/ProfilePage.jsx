import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Avatar, MenuRow } from '../../../shared/components/Primitives';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Button } from '../../../shared/components/Button';
import { BottomNav } from '../../../shared/components/BottomNav';
import { useAuth } from '../../auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { getErrorMessage } from '../../../shared/services/api';
/** Halaman Profil / Akun Saya — disesuaikan dengan desain FIGMA ALYA. */
export default function ProfilePage() {
    const navigate = useNavigate();
    const { user, logout, refreshUser } = useAuth();
    const { toast } = useToast();
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    useEffect(() => {
        // Statistik pesanan & favorit dihitung backend, jadi segarkan setiap halaman profil dibuka.
        refreshUser().catch(() => {
            // Gagal sinkronisasi tidak menghalangi tampilan profil dari sesi lokal.
        });
    }, [refreshUser]);
    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await logout();
            setLogoutOpen(false);
            navigate('/pilih-peran', { replace: true });
        }
        catch (error) {
            toast(getErrorMessage(error), 'error');
        }
        finally {
            setLoggingOut(false);
        }
    };
    if (!user)
        return null;
    return (<div className="page profile-page">
      <header className="app-header app-header--surface">
        <div className="grow">
          <p className="location-label">Akun Saya</p>
          <h1 className="top-bar__title">Profil</h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Notifikasi" onClick={() => navigate('/notifikasi')}>
          <Icon name="notifications" size={22}/>
        </button>
        <button type="button" className="icon-btn" aria-label="Pengaturan" onClick={() => navigate('/profil/pengaturan')}>
          <Icon name="settings" size={22}/>
        </button>
      </header>

      <main className="page-content profile-content">
        <section className="profile-hero">
          <div className="profile-hero__top">
            <div className="profile-hero__avatar-wrap">
              <Avatar name={user.name} src={user.avatarUrl} size="xl" ring/>
              <button type="button" className="profile-hero__edit" aria-label="Edit profil" onClick={() => navigate('/profil/edit')}>
                <Icon name="edit" size={15}/>
              </button>
            </div>
            <button type="button" className="profile-hero__edit-btn" onClick={() => navigate('/profil/edit')}>
              <Icon name="edit" size={15}/>
              Edit Profil
            </button>
          </div>

          <h2 className="profile-hero__name">{user.name}</h2>
          <p className="profile-hero__meta">
            <Icon name="mail" size={14}/>
            {user.email}
          </p>
          <p className="profile-hero__location">
            <Icon name="location_on" size={14}/>
            {user.location}
          </p>
          <span className="profile-hero__badge">
            <Icon name="verified" size={14} filled/>
            Konsumen Aktif
          </span>
        </section>

        <section className="profile-stats" aria-label="Statistik akun">
          <div className="profile-stat">
            <span className="profile-stat__value">{user.stats.totalOrders}</span>
            <span className="profile-stat__label">Total Pesanan</span>
          </div>
          <div className="profile-stat">
            <span className="profile-stat__value">{user.stats.favorites}</span>
            <span className="profile-stat__label">Favorit</span>
          </div>
          <div className="profile-stat">
            <span className="profile-stat__value profile-stat__value--purple">{user.stats.rewardPoints}</span>
            <span className="profile-stat__label">Poin Reward</span>
          </div>
        </section>

        <h2 className="profile-section-label">Akun Saya</h2>
        <div className="profile-menu">
          <MenuRow icon="person" label="Profil Saya" tone="primary" onClick={() => navigate('/profil/edit')}/>
          <MenuRow icon="location_on" label="Alamat Tersimpan" tone="primary" onClick={() => navigate('/profil/alamat')}/>
          <MenuRow icon="favorite" label="UMKM Favorit" tone="primary" onClick={() => navigate('/profil/favorit')}/>
          <MenuRow icon="credit_card" label="Metode Pembayaran" tone="primary" onClick={() => navigate('/profil/pembayaran')}/>
        </div>

        <h2 className="profile-section-label">Lainnya</h2>
        <div className="profile-menu">
          <MenuRow icon="help" label="Pusat Bantuan" tone="neutral" onClick={() => navigate('/profil/bantuan')}/>
          <MenuRow icon="settings" label="Pengaturan" tone="neutral" onClick={() => navigate('/profil/pengaturan')}/>
          <MenuRow icon="logout" label="Keluar" danger onClick={() => setLogoutOpen(true)}/>
        </div>
      </main>

      <BottomNav />

      <BottomSheet open={logoutOpen} onClose={() => setLogoutOpen(false)} title="Keluar dari NaviBiz?">
        <div className="stack" style={{ gap: 14 }}>
          <p className="text-sm text-secondary" style={{ lineHeight: 1.6 }}>
            Kamu perlu masuk kembali untuk melihat pesanan dan riwayat belanjamu.
          </p>
          <div className="row" style={{ gap: 10 }}>
            <Button variant="secondary" block onClick={() => setLogoutOpen(false)} disabled={loggingOut}>
              Batal
            </Button>
            <Button variant="danger" block icon="logout" loading={loggingOut} onClick={handleLogout}>
              Keluar
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>);
}
