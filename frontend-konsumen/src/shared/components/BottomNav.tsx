import { NavLink } from 'react-router-dom';
import { Icon } from './Icon';

const NAV_ITEMS = [
  { to: '/beranda', label: 'Beranda', icon: 'home' },
  { to: '/cari', label: 'Cari', icon: 'search' },
  { to: '/pesanan', label: 'Pesanan', icon: 'receipt_long' },
  { to: '/profil', label: 'Profil', icon: 'person' },
] as const;

/** Bottom navbar role Konsumen — 4 item utama. */
export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navigasi utama">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `bottom-nav__item${isActive ? ' is-active' : ''}`}
        >
          <span className="bottom-nav__icon">
            <Icon name={item.icon} size={22} />
          </span>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
