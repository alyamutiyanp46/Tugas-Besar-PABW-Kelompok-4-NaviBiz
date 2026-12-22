import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';

export default function RegisterSuccess() {
  const navigate = useNavigate();

  return (
    <main className="success-screen">
      <div className="success-icon-box">
        <Check size={48} strokeWidth={3} />
      </div>
      
      <h1 className="success-title">Akun Berhasil Dibuat!</h1>
      <p className="success-subtitle">
        Selamat bergabung di NaviBiz. Mari lengkapi<br />profil tokomu sekarang.
      </p>

      <button 
        className="btn-primary-full" 
        onClick={() => navigate('/setup-store')}
        style={{ width: '100%', maxWidth: '342px' }}
      >
        Mulai Setup Toko
      </button>
    </main>
  );
}
