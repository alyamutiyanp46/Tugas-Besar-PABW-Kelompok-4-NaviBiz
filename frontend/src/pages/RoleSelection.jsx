import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Store, Lightbulb, TrendingUp, Check } from 'lucide-react';

export default function RoleSelection() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('pemilik_umkm');

  const onContinue = () => {
    const ts = Date.now();
    if (selectedRole === 'konsumen') {
      window.location.href = `http://localhost:8080/TUBES_WEBPRO_ALYA_Gabungan/TUBES_WEBPRO_KONSUMEN/#/login`;
    } else if (selectedRole === 'investor') {
      window.location.href = `http://localhost:8080/TUBES_WEBPRO_ALYA_Gabungan/TUBESWEBPRO_INVESTOR/frontend/dist/index.html?t=${ts}#/login`;
    } else if (selectedRole === 'calon_pemilik') {
      window.location.href = `http://localhost:8080/TUBES_WEBPRO_ALYA_Gabungan/TUBES_WEBPRO_ZALFAA/frontend/dist/index.html?t=${ts}#/login`;
    } else {
      navigate('/login');
    }
  };

  return (
    <main className="role-screen-new">
      <div className="role-header-top">
        <button className="otp-back-btn" onClick={() => navigate(-1)} aria-label="Kembali" style={{ marginBottom: 0 }}>
          <ArrowLeft size={20} color="#111827" />
        </button>
      </div>

      <div style={{ padding: '0 24px' }}>
        <h1 className="role-title-center">Pilih Peran Anda</h1>
        <p className="role-subtitle-center">
          Pilih profil yang paling sesuai dengan Anda untuk<br />pengalaman terbaik.
        </p>
      </div>

      <div className="role-grid-new">
        {/* Konsumen */}
        <div
          className={`role-card-new ${selectedRole === 'konsumen' ? 'active' : ''}`}
          onClick={() => setSelectedRole('konsumen')}
        >
          <div className="role-card-icon">
            <ShoppingBag size={24} />
          </div>
          <span className="role-card-label">Konsumen</span>
          {selectedRole === 'konsumen' && <div className="role-check-new"><Check size={14} strokeWidth={3} /></div>}
        </div>

        {/* Pemilik UMKM */}
        <div
          className={`role-card-new ${selectedRole === 'pemilik_umkm' ? 'active' : ''}`}
          onClick={() => setSelectedRole('pemilik_umkm')}
        >
          <div className="role-card-icon">
            <Store size={24} />
          </div>
          <span className="role-card-label">Pemilik UMKM</span>
          {selectedRole === 'pemilik_umkm' && <div className="role-check-new"><Check size={14} strokeWidth={3} /></div>}
        </div>

        {/* Calon Pemilik UMKM */}
        <div
          className={`role-card-new ${selectedRole === 'calon_pemilik' ? 'active' : ''}`}
          onClick={() => setSelectedRole('calon_pemilik')}
        >
          <div className="role-card-icon">
            <Lightbulb size={24} />
          </div>
          <span className="role-card-label" style={{ lineHeight: 1.3 }}>Calon Pemilik<br />UMKM</span>
          {selectedRole === 'calon_pemilik' && <div className="role-check-new"><Check size={14} strokeWidth={3} /></div>}
        </div>

        {/* Investor */}
        <div
          className={`role-card-new ${selectedRole === 'investor' ? 'active' : ''}`}
          onClick={() => setSelectedRole('investor')}
        >
          <div className="role-card-icon">
            <TrendingUp size={24} />
          </div>
          <span className="role-card-label">Investor</span>
          {selectedRole === 'investor' && <div className="role-check-new"><Check size={14} strokeWidth={3} /></div>}
        </div>
      </div>

      <div className="role-footer-new">
        <button className="btn-primary-full" onClick={onContinue}>
          Lanjutkan
        </button>
      </div>
    </main>
  );
}
