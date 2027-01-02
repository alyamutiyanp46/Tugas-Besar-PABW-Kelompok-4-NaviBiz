import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleDollarSign } from 'lucide-react';
import BrandLogo from '../components/BrandLogo.jsx';

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    // Navigate to role selection after a delay
    const timer = setTimeout(() => {
      navigate('/role-selection', { replace: true });
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="splash-full">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
        <BrandLogo variant="light" className="splash-brand-logo" />
        
        <div className="splash-illustration-box" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <CircleDollarSign size={120} color="white" strokeWidth={1.5} style={{ filter: 'drop-shadow(0px 10px 20px rgba(0,0,0,0.2))' }} />
        </div>
      </div>

      <div style={{ width: '100%', textAlign: 'center' }}>
        <p className="splash-tagline-text">Kelola Bisnis UMKM Lebih Mudah dan<br/>Cerdas</p>
        <p className="splash-loading-text">MEMUAT DATA...</p>
      </div>
    </div>
  );
}

