import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ShoppingBag, Store, Lightbulb } from 'lucide-react';
import { AppContainer, PageHeader, Button } from '../shared/components/index.js';
import { registerUrl } from '../lib/auth.js';

const ROLES = [
  { id: 'konsumen', label: 'Konsumen', icon: ShoppingBag, tone: 'amber' },
  { id: 'pemilik_umkm', label: 'Pemilik UMKM', icon: Store, tone: 'blue' },
  { id: 'calon_pemilik', label: 'Calon Pemilik UMKM', icon: Lightbulb, tone: 'green' },
];

export function PilihPeranPage() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('pemilik_umkm');

  const handleContinue = () => {
    window.location.assign(registerUrl(selectedRole));
  };

  return (
    <AppContainer white>
      <PageHeader transparent onBack={() => navigate('/login')} />
      <div className="auth-body">
        <div className="auth-heading">
          <h1 className="auth-title">Pilih Peran Anda</h1>
          <p className="auth-subtitle">
            Pilih profil yang paling sesuai dengan Anda untuk pengalaman terbaik.
          </p>
        </div>

        <div className="role-grid" role="radiogroup" aria-label="Pilih peran akun">
          {ROLES.map(({ id, label, icon: Icon }) => {
            const isSelected = selectedRole === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`role-card ${isSelected ? 'is-selected' : ''}`}
                onClick={() => setSelectedRole(id)}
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

        <Button variant="primary" size="lg" fullWidth onClick={handleContinue}>
          Lanjutkan
        </Button>

        <p className="auth-switch">
          Sudah punya akun?{' '}
          <button type="button" className="auth-link" onClick={() => navigate('/login')}>
            Masuk
          </button>
        </p>
      </div>
    </AppContainer>
  );
}
