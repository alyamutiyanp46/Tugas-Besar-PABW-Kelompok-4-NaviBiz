import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
const ROLES = [
    { id: 'konsumen', label: 'Konsumen', icon: 'shopping_bag' },
    { id: 'pemilik_umkm', label: 'Pemilik UMKM', icon: 'storefront' },
    { id: 'calon_pemilik', label: 'Calon Pemilik UMKM', icon: 'lightbulb' },
    { id: 'investor', label: 'Investor', icon: 'trending_up' },
];
/**
 * Halaman Pilih Peran — diadaptasi dari PilihPeranPage.jsx di repositori tim NaviBiz.
 * Menjadi satu-satunya landing page untuk role Konsumen.
 */
export default function PilihPeranPage() {
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState('konsumen');
    const [notice, setNotice] = useState('');
    const handleContinue = () => {
        window.localStorage.setItem('selected_role', selectedRole);
        if (selectedRole !== 'konsumen') {
            setNotice('Aplikasi ini khusus untuk role Konsumen. Pilih Konsumen untuk melanjutkan ke halaman masuk.');
            return;
        }
        navigate('/masuk');
    };
    return (<div className="page auth-page role-page">
      <main className="auth role-auth">
        <div className="auth__brand">
          <span className="auth__brand-mark" aria-hidden="true">
            <Icon name="storefront" size={28} filled/>
          </span>
          <span className="auth__brand-name">
            Navi<span className="auth__brand-accent">Biz</span>
          </span>
        </div>

        <h1 className="auth__title">Pilih Peran Anda</h1>
        <p className="auth__subtitle">
          Pilih profil yang paling sesuai dengan Anda untuk pengalaman terbaik.
        </p>

        <div className="role-grid" role="radiogroup" aria-label="Pilih peran akun">
          {ROLES.map((role) => {
            const isSelected = selectedRole === role.id;
            return (<button key={role.id} type="button" role="radio" aria-checked={isSelected} className={`role-card${isSelected ? ' is-selected' : ''}`} onClick={() => {
                    setSelectedRole(role.id);
                    setNotice('');
                }}>
                {isSelected && (<span className="role-card__check" aria-hidden="true">
                    <Icon name="check" size={14} weight={700}/>
                  </span>)}
                <span className="role-card__icon">
                  <Icon name={role.icon} size={26}/>
                </span>
                <span className="role-card__label">{role.label}</span>
              </button>);
        })}
        </div>

        {notice && (<p className="role-notice" role="alert">
            {notice}
          </p>)}

        <Button size="lg" block onClick={handleContinue}>
          Lanjutkan
        </Button>

        <p className="auth__footer">NaviBiz • UMKM Ecosystem 2024</p>
      </main>
    </div>);
}
