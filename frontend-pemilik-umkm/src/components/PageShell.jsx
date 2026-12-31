import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Store } from 'lucide-react';
import BottomNavigation from './BottomNavigation.jsx';

export default function PageShell({
  title,
  subtitle,
  children,
  showBack = false,
  onBack,
  showBottomNav = true,
}) {
  const navigate = useNavigate();

  return (
    <div className="phone-shell">
      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          {showBack ? (
            <button
              className="header-icon-btn"
              onClick={() => (onBack ? onBack() : navigate(-1))}
              aria-label="Kembali"
            >
              <ArrowLeft size={20} />
            </button>
          ) : (
            <div className="header-logo-icon">
              <Store size={20} />
            </div>
          )}
          <div>
            <div className="header-title">{title}</div>
            {subtitle && <div className="header-subtitle">{subtitle}</div>}
          </div>
        </div>

      </header>

      {/* Content */}
      <section className="screen-content">
        {children}
      </section>

      {/* Bottom Nav */}
      {showBottomNav && <BottomNavigation />}
    </div>
  );
}
