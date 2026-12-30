import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ShoppingBag, Store, Lightbulb, TrendingUp } from 'lucide-react';
import { AppContainer, PageHeader, Button } from '../shared/components/index.js';

const ROLES = [
  { id: 'konsumen', label: 'Konsumen', icon: ShoppingBag, tone: 'amber' },
  { id: 'pemilik_umkm', label: 'Pemilik UMKM', icon: Store, tone: 'blue' },
  { id: 'calon_pemilik', label: 'Calon Pemilik UMKM', icon: Lightbulb, tone: 'green' },
  { id: 'investor', label: 'Investor', icon: TrendingUp, tone: 'violet' },
];

export function PilihPeranPage() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('calon_pemilik');
  const [notice, setNotice] = useState('');

  const handleContinue = () => {
    localStorage.setItem('selected_role', selectedRole);
    if (selectedRole === 'konsumen') {
      window.location.href = './konsumen.html#/masuk';
      return;
    }
    if (selectedRole === 'pemilik_umkm') {
      window.location.href = './pemilik-umkm.html#/login';
      return;
    }
    if (selectedRole === 'calon_pemilik') {
      navigate('/login');
      return;
    }
    setNotice('Versi yang sedang dirapikan saat ini adalah role Calon Pemilik UMKM. Kamu tetap bisa mencoba alur masuk.');
    navigate('/login');
  };

  return (
    <AppContainer white>
      <PageHeader transparent onBack={() => navigate('/')} />
      <div className="auth-body">
        <div className="auth-heading">
          <h1 className="auth-title">Pilih Peran Anda</h1>
          <p className="auth-subtitle">
            Pilih profil yang paling sesuai dengan Anda untuk pengalaman terbaik.
          </p>
        </div>

        <div className="role-grid" role="radiogroup" aria-label="Pilih peran akun">
          {ROLES.map(({ id, label, icon: Icon, tone }) => {
            const isSelected = selectedRole === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`role-card ${isSelected ? 'is-selected' : ''}`}
                onClick={() => {
                  setSelectedRole(id);
                  setNotice('');
                }}
              >
                {isSelected && (
                  <span className="role-card__check" aria-hidden="true">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
                <span className="role-card__icon">
                  <Icon size={25} strokeWidth={1.9} />
                </span>
                <span className="role-card__label">{label}</span>
              </button>
            );
          })}
        </div>

        {notice && <div className="auth-error-banner">{notice}</div>}

        <Button variant="primary" size="lg" fullWidth onClick={handleContinue}>
          Lanjutkan
        </Button>
      </div>
    </AppContainer>
  );
}
