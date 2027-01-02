import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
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
            <BrandLogo mark className="page-brand-mark" />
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

