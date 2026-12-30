import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, CircleDollarSign } from 'lucide-react';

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
        <div className="splash-logo-box">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 10V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V10H4Z" fill="white"/>
            <path d="M2.4 7.6L4.1 3.4C4.3 2.9 4.8 2.5 5.4 2.5H18.6C19.2 2.5 19.7 2.9 19.9 3.4L21.6 7.6C21.8 8.1 21.7 8.7 21.2 9.2C20.8 9.6 20.3 9.8 19.7 9.8C18.4 9.8 17.3 8.9 17 7.6C16.7 8.9 15.6 9.8 14.3 9.8C13 9.8 11.9 8.9 11.6 7.6C11.3 8.9 10.2 9.8 8.9 9.8C7.6 9.8 6.5 8.9 6.2 7.6C5.9 8.9 4.8 9.8 3.5 9.8C2.9 9.8 2.4 9.6 2 9.2C1.5 8.7 1.4 8.1 2.4 7.6Z" fill="white"/>
          </svg>
        </div>
        <h1 className="splash-title-large">NaviBiz</h1>
        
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
