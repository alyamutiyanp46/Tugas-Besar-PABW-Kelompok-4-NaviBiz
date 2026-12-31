import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, Package, BarChart2, UserRound } from 'lucide-react';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;

  return (
    <div className="bottom-nav">
      <button 
        className={`bottom-nav-link ${path === '/dashboard' ? 'active' : ''}`}
        onClick={() => navigate('/dashboard')}
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <Home size={24} />
        <span>Beranda</span>
      </button>
      <button 
        className={`bottom-nav-link ${path.includes('/kasir') ? 'active' : ''}`}
        onClick={() => navigate('/kasir')}
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <ShoppingBag size={24} />
        <span>Penjualan</span>
      </button>
      <button 
        className={`bottom-nav-link ${path === '/stok' ? 'active' : ''}`}
        onClick={() => navigate('/stok')}
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <Package size={24} />
        <span>Stok</span>
      </button>
      <button 
        className={`bottom-nav-link ${path.includes('/sales') ? 'active' : ''}`}
        onClick={() => navigate('/sales')}
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <BarChart2 size={24} />
        <span>Laporan</span>
      </button>
      <button 
        className={`bottom-nav-link ${path === '/pengaturan' ? 'active' : ''}`}
        onClick={() => navigate('/pengaturan')}
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <UserRound size={24} />
        <span>Profil</span>
      </button>
    </div>
  );
}

