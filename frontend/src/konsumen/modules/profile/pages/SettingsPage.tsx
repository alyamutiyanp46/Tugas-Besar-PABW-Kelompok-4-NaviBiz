import { useToast } from '../../../shared/context/ToastContext';
import { Icon } from '../../../shared/components/Icon';
import { TopBar } from '../../../shared/components/AppHeader';
import { LoadingState, ErrorState } from '../../../shared/components/States';
import { useAsync } from '../../../shared/hooks/useAsync';
import { profileService } from '../services/profileService';
import { getErrorMessage } from '../../../shared/services/api';
import type { ProfileSettings } from '../../../shared/types/entities';

/** Sub-halaman profil — Pengaturan Aplikasi. */
export default function SettingsPage() {
  const { toast } = useToast();
  const { data, loading, error, reload, setData } = useAsync<ProfileSettings>(
    () => profileService.getSettings(),
    [],
  );

  const toggle = async (key: keyof ProfileSettings, value: boolean) => {
    if (!data) return;
    const previous = data;
    setData({ ...data, [key]: value });
    try {
      const updated = await profileService.updateSettings({ [key]: value });
      setData(updated);
      toast('Pengaturan disimpan.', 'success');
    } catch (err) {
      setData(previous);
      toast(getErrorMessage(err), 'error');
    }
  };

  const changeLanguage = async (language: string) => {
    if (!data) return;
    try {
      const updated = await profileService.updateSettings({ language });
      setData(updated);
      toast('Bahasa diperbarui.', 'success');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="page">
      <TopBar title="Pengaturan" />

      <main className="page-content">
        {loading && <LoadingState label="Memuat pengaturan" rows={2} />}
        {error && !loading && <ErrorState message={error} onRetry={reload} />}

        {!loading && !error && data && (
          <>
            <h2 className="profile-section-label" style={{ marginTop: 4 }}>
              Notifikasi
            </h2>
            <div className="subpage-card">
              {(
                [
                  {
                    key: 'pushOrderUpdates' as const,
                    label: 'Update Pesanan',
                    desc: 'Status pesanan dan pengiriman',
                  },
                  { key: 'pushPromos' as const, label: 'Promo & Voucher', desc: 'Penawaran spesial dari UMKM' },
                ]
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="toggle-row"
                  aria-pressed={data[item.key]}
                  onClick={() => toggle(item.key, !data[item.key])}
                >
                  <span>
                    <span className="toggle-row__label" style={{ display: 'block' }}>
                      {item.label}
                    </span>
                    <span className="toggle-row__desc">{item.desc}</span>
                  </span>
                  <span className={`switch${data[item.key] ? ' is-on' : ''}`} aria-hidden="true" />
                </button>
              ))}
            </div>

            <h2 className="profile-section-label">Preferensi Aplikasi</h2>
            <div className="subpage-card">
              <div className="toggle-row" style={{ opacity: 0.6 }}>
                <span>
                  <span className="toggle-row__label" style={{ display: 'block' }}>
                    Mode Gelap
                  </span>
                  <span className="toggle-row__desc">Segera hadir</span>
                </span>
                <span className="switch" aria-hidden="true" />
              </div>
              <hr className="divider" />
              <div className="field" style={{ marginTop: 12 }}>
                <label className="field-label" htmlFor="language-select">
                  Bahasa
                </label>
                <div className="field-control">
                  <Icon name="language" size={20} className="text-muted" />
                  <select
                    id="language-select"
                    className="field-input"
                    value={data.language}
                    onChange={(event) => changeLanguage(event.target.value)}
                  >
                    <option value="id">Bahasa Indonesia</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
