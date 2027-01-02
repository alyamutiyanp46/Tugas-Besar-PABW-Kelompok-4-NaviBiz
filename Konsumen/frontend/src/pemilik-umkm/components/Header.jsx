import React from 'react';
import { ArrowLeft, LogOut, Store } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Header({ title, subtitle, showBack = false, showLogout = false }) {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('navibiz_token');
    localStorage.removeItem('navibiz_user');
    localStorage.removeItem('navibiz_store');
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-header">
      <div className="d-flex align-items-center gap-3">
        {showBack ? (
          <button className="icon-btn" type="button" onClick={() => navigate(-1)} aria-label="Kembali">
            <ArrowLeft size={18} />
          </button>
        ) : (
          <div className="brand-mark">
            <Store size={22} />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="page-title mb-0">{title}</h1>
          {subtitle && <p className="page-subtitle mb-0">{subtitle}</p>}
        </div>
      </div>
      {showLogout && (
        <button className="icon-btn" type="button" onClick={logout} aria-label="Keluar">
          <LogOut size={18} />
        </button>
      )}
    </header>
  );
}
