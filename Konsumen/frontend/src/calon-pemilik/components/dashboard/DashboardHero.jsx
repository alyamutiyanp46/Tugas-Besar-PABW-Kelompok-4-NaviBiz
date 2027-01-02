import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function DashboardHero({ userName, avatarUrl }) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const container = document.querySelector('.app-container');
    if (!container) return;
    const handleScroll = () => setScrolled(container.scrollTop > 60);
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const initial = userName?.charAt(0);

  return (
    <>
      {/* STICKY HEADER */}
      <div className={`sticky-header ${scrolled ? 'sticky-header--visible' : ''}`}>
        <h1 className="sticky-header__brand">NaviBiz</h1>
        <div className="sticky-header__right">
          <div
            className="sticky-header__avatar"
            onClick={() => navigate('/profil')}
            style={{ cursor: 'pointer' }}
          >
            {avatarUrl ? <img src={avatarUrl} alt={userName} /> : <span>{initial}</span>}
          </div>
        </div>
      </div>

      {/* HERO */}
      <header className="dashboard-hero">
        <div className="dashboard-hero__top">
          <h1 className="dashboard-hero__brand">NaviBiz</h1>

          {/* GREETING pindah ke sini — pojok kanan atas sejajar NaviBiz */}
          <div
            className="dashboard-hero__greeting"
            onClick={() => navigate('/profil')}
            style={{ cursor: 'pointer', marginBottom: 0, marginTop: 0 }}
          >
            {avatarUrl ? (
              <img className="dashboard-hero__avatar" src={avatarUrl} alt={userName} />
            ) : (
              <span className="dashboard-hero__avatar dashboard-hero__avatar--placeholder">
                {initial}
              </span>
            )}
            <span>Halo <strong>{userName}!</strong></span>
          </div>
        </div>
      </header>
    </>
  );
}